import type { FulfillmentType } from "@prisma/client";
import { prisma } from "@/server/db/prisma";
import { ApiError } from "@/server/http";

export interface QuoteItemInput {
  productId: string;
  quantity: number;
}

export interface TaxConfig {
  taxEnabled: boolean;
  rateBps: number; // e.g., 500 = 5.00%
  isTaxInclusive: boolean;
}

const DEFAULT_DELIVERY_FEE_MINOR = 7500; // ₹75.00 fallback when no zone matches
const DEFAULT_FREE_DELIVERY_THRESHOLD_MINOR = 150000; // ₹1,500.00 fallback

export async function getTaxConfig(): Promise<TaxConfig> {
  const setting = await prisma.storeSetting.findUnique({
    where: { key: "tax" },
  });
  if (!setting || typeof setting.value !== "object" || setting.value === null) {
    return { taxEnabled: false, rateBps: 0, isTaxInclusive: false };
  }
  const val = setting.value as Record<string, unknown>;
  return {
    taxEnabled: Boolean(val.taxEnabled ?? false),
    rateBps: Number(val.rateBps ?? 0),
    isTaxInclusive: Boolean(val.isTaxInclusive ?? false),
  };
}

export async function resolveDeliveryLocationByPostalCode(postalCode?: string) {
  const normalized = (postalCode ?? "").trim();
  if (normalized) {
    const zone = await prisma.deliveryZone.findFirst({
      where: {
        isActive: true,
        postalCodes: { has: normalized },
        location: { isActive: true, acceptsDelivery: true },
      },
      include: { location: true },
    });
    if (zone) {
      return { location: zone.location, zone };
    }
  }

  // Fallback to first active delivery-enabled branch when PIN zones are not yet configured
  const fallbackLocation = await prisma.bakeryLocation.findFirst({
    where: { isActive: true, acceptsDelivery: true },
    orderBy: { createdAt: "asc" },
  });
  if (!fallbackLocation) {
    throw new ApiError(
      400,
      "NO_DELIVERY_LOCATION",
      "No active bakery branch is available for delivery."
    );
  }
  return { location: fallbackLocation, zone: null };
}

export async function computeCartQuote(params: {
  locationId?: string;
  fulfillmentType: FulfillmentType;
  postalCode?: string;
  promoCode?: string;
  items: QuoteItemInput[];
}) {
  if (!params.items.length) {
    throw new ApiError(400, "EMPTY_CART", "At least one item is required.");
  }

  let resolvedLocationId = params.locationId;
  let matchedZone: Awaited<
    ReturnType<typeof resolveDeliveryLocationByPostalCode>
  >["zone"] = null;

  if (params.fulfillmentType === "DELIVERY") {
    const resolved = await resolveDeliveryLocationByPostalCode(params.postalCode);
    resolvedLocationId = resolved.location.id;
    matchedZone = resolved.zone;
  } else {
    if (!resolvedLocationId) {
      const firstPickup = await prisma.bakeryLocation.findFirst({
        where: { isActive: true, acceptsPickup: true },
        orderBy: { createdAt: "asc" },
      });
      if (!firstPickup) {
        throw new ApiError(
          400,
          "NO_PICKUP_LOCATION",
          "No active pickup location found."
        );
      }
      resolvedLocationId = firstPickup.id;
    }
  }

  const location = await prisma.bakeryLocation.findUnique({
    where: { id: resolvedLocationId },
  });
  if (!location || !location.isActive) {
    throw new ApiError(404, "LOCATION_NOT_FOUND", "Selected bakery branch not found.");
  }

  const productIds = Array.from(new Set(params.items.map((i) => i.productId)));
  const locationProducts = await prisma.locationProduct.findMany({
    where: {
      locationId: location.id,
      productId: { in: productIds },
      isEnabled: true,
      product: { isActive: true },
    },
    include: { product: true },
  });

  const lpMap = new Map(locationProducts.map((lp) => [lp.productId, lp]));
  const pricedItems: Array<{
    productId: string;
    categoryId: string;
    name: string;
    unitPriceMinor: number;
    quantity: number;
    lineTotalMinor: number;
    availableStock: number;
  }> = [];

  let subtotalMinor = 0;

  for (const item of params.items) {
    if (item.quantity <= 0 || !Number.isInteger(item.quantity)) {
      throw new ApiError(400, "INVALID_QUANTITY", "Quantity must be a positive integer.");
    }
    const lp = lpMap.get(item.productId);
    if (!lp) {
      throw new ApiError(
        400,
        "PRODUCT_UNAVAILABLE",
        `Product ${item.productId} is not available at ${location.name}.`
      );
    }
    if (lp.stockQuantity < item.quantity || lp.availability === "SOLD_OUT") {
      throw new ApiError(
        409,
        "INSUFFICIENT_STOCK",
        `${lp.product.name} has only ${lp.stockQuantity} left at ${location.name}.`
      );
    }

    const unitPriceMinor = lp.priceOverrideMinor ?? lp.product.basePriceMinor;
    const lineTotalMinor = unitPriceMinor * item.quantity;
    subtotalMinor += lineTotalMinor;

    pricedItems.push({
      productId: lp.productId,
      categoryId: lp.product.categoryId,
      name: lp.product.name,
      unitPriceMinor,
      quantity: item.quantity,
      lineTotalMinor,
      availableStock: lp.stockQuantity,
    });
  }

  // Delivery fee
  let deliveryFeeMinor = 0;
  if (params.fulfillmentType === "DELIVERY") {
    const fee = matchedZone?.deliveryFeeMinor ?? DEFAULT_DELIVERY_FEE_MINOR;
    const threshold =
      matchedZone?.freeThresholdMinor ?? DEFAULT_FREE_DELIVERY_THRESHOLD_MINOR;
    deliveryFeeMinor = subtotalMinor >= threshold ? 0 : fee;
  }

  // Promotion (optional)
  let promotionId: string | null = null;
  let discountMinor = 0;
  if (params.promoCode?.trim()) {
    const now = new Date();
    const promo = await prisma.promotion.findFirst({
      where: {
        code: params.promoCode.trim().toUpperCase(),
        isActive: true,
        startsAt: { lte: now },
        endsAt: { gte: now },
        OR: [{ locationId: null }, { locationId: location.id }],
      },
    });
    if (
      promo &&
      subtotalMinor >= promo.minOrderMinor &&
      (promo.usageLimit === null || promo.usageCount < promo.usageLimit)
    ) {
      const hasProductFilter = promo.applicableProductIds.length > 0;
      const hasCategoryFilter = promo.applicableCategoryIds.length > 0;
      const eligibleSubtotal =
        !hasProductFilter && !hasCategoryFilter
          ? subtotalMinor
          : pricedItems
              .filter(
                (item) =>
                  (hasProductFilter &&
                    promo.applicableProductIds.includes(item.productId)) ||
                  (hasCategoryFilter &&
                    promo.applicableCategoryIds.includes(item.categoryId))
              )
              .reduce((sum, item) => sum + item.lineTotalMinor, 0);

      if (eligibleSubtotal > 0) {
        promotionId = promo.id;
        if (promo.discountType === "PERCENTAGE") {
          discountMinor = Math.round(
            (eligibleSubtotal * promo.discountValue) / 100
          );
          if (promo.maxDiscountMinor !== null) {
            discountMinor = Math.min(discountMinor, promo.maxDiscountMinor);
          }
        } else if (promo.discountType === "FIXED_AMOUNT") {
          discountMinor = Math.min(promo.discountValue, eligibleSubtotal);
        } else if (promo.discountType === "FREE_DELIVERY") {
          deliveryFeeMinor = 0;
        }
      }
    }
  }

  // Flexible DB tax config (zero hardcoded GST rates)
  const taxCfg = await getTaxConfig();
  const taxableBase = Math.max(0, subtotalMinor - discountMinor);
  const taxMinor =
    taxCfg.taxEnabled && !taxCfg.isTaxInclusive && taxCfg.rateBps > 0
      ? Math.round((taxableBase * taxCfg.rateBps) / 10000)
      : 0;

  const totalMinor = Math.max(0, taxableBase + deliveryFeeMinor + taxMinor);

  return {
    location: {
      id: location.id,
      slug: location.slug,
      name: location.name,
    },
    items: pricedItems,
    promotionId,
    subtotalMinor,
    discountMinor,
    deliveryFeeMinor,
    taxMinor,
    totalMinor,
    currency: "INR" as const,
  };
}
