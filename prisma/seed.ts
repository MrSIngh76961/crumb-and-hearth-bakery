import "dotenv/config";
import { PrismaClient, type AvailabilityStatus } from "@prisma/client";
import bcrypt from "bcryptjs";
import { LOCATIONS } from "../src/data/locations";
import { PRODUCT_CATEGORIES, PRODUCTS } from "../src/data/products";

const prisma = new PrismaClient();

function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function mapAvailability(val: string): AvailabilityStatus {
  if (val === "Limited Batch") return "LOW_STOCK";
  if (val === "Sold Out") return "SOLD_OUT";
  if (val === "Pre-Order") return "PRE_ORDER";
  return "IN_STOCK";
}

/**
 * Converts existing mock catalog prices to integer INR paise
 * using a clean 100x paise representation (e.g. 11.5 -> 1150 -> ₹115.00 or ₹11.50?
 * Wait: INR bakery pricing: multiply mock USD units by 40 for realistic INR rupee pricing,
 * e.g., $11.50 -> ₹460 (46000 paise), $5.75 -> ₹230 (23000 paise)).
 */
function toInrPaise(mockPrice: number): number {
  return Math.round(mockPrice * 40 * 100);
}

async function main() {
  console.log("Seeding Crumb & Hearth local PostgreSQL database...");

  // 1. Store Settings (Flexible Tax Config - zero hardcoded GST)
  await prisma.storeSetting.upsert({
    where: { key: "tax" },
    update: {},
    create: {
      key: "tax",
      value: {
        taxEnabled: false,
        rateBps: 0,
        isTaxInclusive: true,
        note: "Pending CA confirmation before enabling GST calculation",
      },
    },
  });

  // 2. Locations + Delivery Zones + Fulfillment Slots
  const locationMap = new Map<string, string>();
  for (const loc of LOCATIONS) {
    const isFirst = loc.id === "west-village";
    const dbLoc = await prisma.bakeryLocation.upsert({
      where: { slug: loc.id },
      update: {
        name: loc.name,
        subtitle: loc.subtitle,
        address: loc.address,
        phone: loc.phone,
        email: loc.email,
        openingHours: loc.hours,
        imageUrl: loc.image,
        highlights: loc.highlights,
      },
      create: {
        slug: loc.id,
        name: loc.name,
        subtitle: loc.subtitle,
        address: loc.address,
        city: isFirst ? "Mumbai" : "Bengaluru",
        state: isFirst ? "MH" : "KA",
        postalCode: isFirst ? "400001" : "560001",
        phone: loc.phone,
        email: loc.email,
        openingHours: loc.hours,
        imageUrl: loc.image,
        highlights: loc.highlights,
        acceptsPickup: true,
        acceptsDelivery: true,
      },
    });
    locationMap.set(loc.id, dbLoc.id);

    const existingZones = await prisma.deliveryZone.count({
      where: { locationId: dbLoc.id },
    });
    if (existingZones === 0) {
      await prisma.deliveryZone.create({
        data: {
          locationId: dbLoc.id,
          name: `${loc.name} Core Zone`,
          postalCodes: isFirst
            ? ["400001", "400002", "400005", "400050", "10012"]
            : ["560001", "560002", "560025", "560038", "10013"],
          deliveryFeeMinor: 6000, // ₹60
          freeThresholdMinor: 120000, // ₹1,200
          minOrderMinor: 25000, // ₹250
          estimatedMinutes: 40,
        },
      });
    }

    const existingSlots = await prisma.fulfillmentSlot.count({
      where: { locationId: dbLoc.id },
    });
    if (existingSlots === 0) {
      await prisma.fulfillmentSlot.createMany({
        data: [
          {
            locationId: dbLoc.id,
            fulfillmentType: "PICKUP",
            label: "08:30 AM – 09:30 AM",
            startHour: 8,
            endHour: 9,
            maxOrders: 20,
          },
          {
            locationId: dbLoc.id,
            fulfillmentType: "PICKUP",
            label: "11:00 AM – 12:00 PM",
            startHour: 11,
            endHour: 12,
            maxOrders: 25,
          },
          {
            locationId: dbLoc.id,
            fulfillmentType: "DELIVERY",
            label: "10:00 AM – 11:30 AM",
            startHour: 10,
            endHour: 11,
            maxOrders: 15,
          },
          {
            locationId: dbLoc.id,
            fulfillmentType: "DELIVERY",
            label: "04:00 PM – 05:30 PM",
            startHour: 16,
            endHour: 17,
            maxOrders: 20,
          },
        ],
      });
    }
  }

  // 3. Categories
  const categoryMap = new Map<string, string>();
  for (let i = 0; i < PRODUCT_CATEGORIES.length; i++) {
    const name = PRODUCT_CATEGORIES[i];
    const slug = slugify(name);
    const cat = await prisma.category.upsert({
      where: { slug },
      update: { name, sortOrder: i },
      create: {
        slug,
        name,
        description: `Handcrafted ${name.toLowerCase()} baked fresh daily.`,
        sortOrder: i,
      },
    });
    categoryMap.set(name, cat.id);
  }

  // 4. Products + Per-Location Inventory
  const productMap = new Map<string, { id: string; priceMinor: number; name: string }>();
  for (let i = 0; i < PRODUCTS.length; i++) {
    const p = PRODUCTS[i];
    const categoryId = categoryMap.get(p.category);
    if (!categoryId) continue;
    const basePriceMinor = toInrPaise(p.price);

    const dbProd = await prisma.product.upsert({
      where: { slug: p.slug },
      update: {
        name: p.name,
        description: p.description,
        basePriceMinor,
        imageUrl: p.image,
        isFeatured: Boolean(p.featured),
        isBestseller: Boolean(p.bestSeller),
        isFreshlyBaked: Boolean(p.freshlyBaked),
      },
      create: {
        sku: `CH-${String(i + 101).padStart(3, "0")}`,
        slug: p.slug,
        name: p.name,
        subtitle: p.shortDescription,
        description: p.description,
        categoryId,
        basePriceMinor,
        imageUrl: p.image,
        weightOrSize: p.weightOrSize ?? null,
        ingredients: p.ingredients ?? [],
        allergens: p.allergens ?? [],
        dietaryTags: p.dietaryTags ?? [],
        bakeTime: p.bakeTime ?? null,
        isFeatured: Boolean(p.featured),
        isBestseller: Boolean(p.bestSeller),
        isFreshlyBaked: Boolean(p.freshlyBaked),
      },
    });

    productMap.set(p.id, {
      id: dbProd.id,
      priceMinor: basePriceMinor,
      name: dbProd.name,
    });

    for (const [, locId] of locationMap) {
      const initialQty = p.availability === "Limited Batch" ? 6 : 24;
      await prisma.locationProduct.upsert({
        where: {
          locationId_productId: { locationId: locId, productId: dbProd.id },
        },
        update: {},
        create: {
          locationId: locId,
          productId: dbProd.id,
          stockQuantity: initialQty,
          lowStockThreshold: 5,
          availability: mapAvailability(p.availability),
        },
      });
    }
  }

  // 5. Users: Admin, Staff (4 roles), and Sample Customer
  const defaultPasswordHash = await bcrypt.hash("bakery123", 10);
  const staffPasswordHash = await bcrypt.hash("staff123", 10);
  const adminPasswordHash = await bcrypt.hash("admin123", 10);

  const westVillageId = locationMap.get("west-village")!;
  const sohoId = locationMap.get("soho-conservatory")!;

  await prisma.user.upsert({
    where: { email: "admin@crumbandhearth.com" },
    update: {},
    create: {
      email: "admin@crumbandhearth.com",
      fullName: "Elena Vance",
      phone: "+91 98200 00001",
      passwordHash: adminPasswordHash,
      role: "ADMIN",
    },
  });

  const staffSeeds = [
    {
      email: "marcus.kitchen@crumbandhearth.com",
      fullName: "Marcus Bellini",
      role: "KITCHEN_MANAGER" as const,
      employeeId: "EMP-101",
      locationId: westVillageId,
      shiftLabel: "Morning Bake (05:30 – 14:00)",
    },
    {
      email: "clara.baker@crumbandhearth.com",
      fullName: "Clara Moreau",
      role: "HEAD_BAKER" as const,
      employeeId: "EMP-102",
      locationId: westVillageId,
      shiftLabel: "Hearth Shift (04:30 – 13:00)",
    },
    {
      email: "noah.pickup@crumbandhearth.com",
      fullName: "Noah Reed",
      role: "PICKUP_COORDINATOR" as const,
      employeeId: "EMP-103",
      locationId: westVillageId,
      shiftLabel: "Counter Shift (07:30 – 16:00)",
    },
    {
      email: "david.dispatch@crumbandhearth.com",
      fullName: "David Kim",
      role: "DELIVERY_DISPATCHER" as const,
      employeeId: "EMP-104",
      locationId: sohoId,
      shiftLabel: "Dispatch Shift (08:30 – 17:00)",
    },
    {
      email: "sarah.wilson@crumbandhearth.com",
      fullName: "Sarah Wilson",
      role: "KITCHEN_MANAGER" as const,
      employeeId: "EMP-201",
      locationId: westVillageId,
      shiftLabel: "Morning Shift · 5:00 AM – 1:30 PM",
    },
    {
      email: "daniel.brown@crumbandhearth.com",
      fullName: "Daniel Brown",
      role: "HEAD_BAKER" as const,
      employeeId: "EMP-202",
      locationId: westVillageId,
      shiftLabel: "Early Hearth · 3:30 AM – 12:00 PM",
    },
    {
      email: "emily.clark@crumbandhearth.com",
      fullName: "Emily Clark",
      role: "PICKUP_COORDINATOR" as const,
      employeeId: "EMP-203",
      locationId: sohoId,
      shiftLabel: "Day Counter · 7:00 AM – 3:30 PM",
    },
    {
      email: "michael.green@crumbandhearth.com",
      fullName: "Michael Green",
      role: "DELIVERY_DISPATCHER" as const,
      employeeId: "EMP-204",
      locationId: westVillageId,
      shiftLabel: "Dispatch Shift · 7:30 AM – 4:00 PM",
    },
  ];

  for (const s of staffSeeds) {
    await prisma.user.upsert({
      where: { email: s.email },
      update: {},
      create: {
        email: s.email,
        fullName: s.fullName,
        passwordHash: staffPasswordHash,
        role: s.role,
        staffProfile: {
          create: {
            locationId: s.locationId,
            employeeId: s.employeeId,
            shiftLabel: s.shiftLabel,
            isOnDuty: true,
          },
        },
      },
    });
  }

  const claire = await prisma.user.upsert({
    where: { email: "claire.beaumont@example.com" },
    update: {},
    create: {
      email: "claire.beaumont@example.com",
      fullName: "Claire Beaumont",
      phone: "+91 98200 11223",
      passwordHash: defaultPasswordHash,
      role: "CUSTOMER",
      customerProfile: {
        create: {
          preferredLocationId: westVillageId,
          dietaryNotes: "Prefer dark-baked crust, no walnuts.",
          defaultFulfillment: "PICKUP",
          addresses: {
            create: [
              {
                label: "Home",
                recipient: "Claire Beaumont",
                phone: "+91 98200 11223",
                streetLine1: "14 Marine Drive, Apt 4B",
                city: "Mumbai",
                state: "MH",
                postalCode: "400001",
                instructions: "Ring bell 4B at lobby.",
                isDefault: true,
              },
            ],
          },
        },
      },
    },
    include: { customerProfile: true },
  });

  // 6. Seed 2 initial orders if DB has none
  const orderCount = await prisma.order.count();
  if (orderCount === 0 && claire.customerProfile) {
    const sourdough = productMap.get("bread-country-sourdough");
    const croissant = productMap.get("pastry-cultured-croissant");

    if (sourdough && croissant) {
      const subtotal = sourdough.priceMinor * 2 + croissant.priceMinor;
      await prisma.order.create({
        data: {
          orderNumber: "CH-1048",
          customerId: claire.customerProfile.id,
          locationId: westVillageId,
          fulfillmentType: "PICKUP",
          status: "READY",
          paymentStatus: "CAPTURED",
          customerName: claire.fullName,
          customerEmail: claire.email,
          customerPhone: claire.phone ?? "+91 98200 11223",
          pickupCode: "PK-4821",
          scheduledDate: "2026-11-27",
          scheduledTime: "08:30 AM – 09:30 AM",
          estimatedReadyLabel: "Ready for Pickup",
          subtotalMinor: subtotal,
          totalMinor: subtotal,
          items: {
            create: [
              {
                productId: sourdough.id,
                productNameSnap: sourdough.name,
                unitPriceMinor: sourdough.priceMinor,
                quantity: 2,
                lineTotalMinor: sourdough.priceMinor * 2,
              },
              {
                productId: croissant.id,
                productNameSnap: croissant.name,
                unitPriceMinor: croissant.priceMinor,
                quantity: 1,
                lineTotalMinor: croissant.priceMinor,
              },
            ],
          },
          statusHistory: {
            create: [
              { toStatus: "NEW", note: "Order placed" },
              { fromStatus: "NEW", toStatus: "ACCEPTED", note: "Accepted by kitchen" },
              { fromStatus: "ACCEPTED", toStatus: "PREPARING", note: "In the oven" },
              { fromStatus: "PREPARING", toStatus: "READY", note: "Packed at pickup counter" },
            ],
          },
        },
      });
    }
  }

  console.log("Seed completed successfully.");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
