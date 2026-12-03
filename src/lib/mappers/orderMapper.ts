import type { AdminOrder, OrderStatus as AdminOrderStatus } from "@/types/admin";
import type { SharedOrder, SharedOrderStatus } from "@/types/panels";

export interface ApiOrderRecord {
  id: string;
  orderNumber: string;
  customerId: string | null;
  guestTrackingToken?: string | null;
  locationId: string;
  fulfillmentType: "PICKUP" | "DELIVERY";
  status:
    | "NEW"
    | "ACCEPTED"
    | "PREPARING"
    | "READY"
    | "OUT_FOR_DELIVERY"
    | "COMPLETED"
    | "CANCELLED";
  paymentStatus: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  deliveryAddressSnap?: {
    streetLine1?: string;
    streetLine2?: string;
    city?: string;
    state?: string;
    postalCode?: string;
  } | null;
  pickupCode?: string | null;
  specialInstructions?: string | null;
  scheduledDate?: string | null;
  scheduledTime?: string | null;
  estimatedReadyLabel?: string | null;
  subtotalMinor: number;
  discountMinor: number;
  deliveryFeeMinor: number;
  taxMinor: number;
  totalMinor: number;
  assignedDriverName?: string | null;
  createdAt: string;
  location?: {
    id: string;
    name: string;
    address?: string;
    slug?: string;
  };
  items: Array<{
    id: string;
    productId: string;
    productNameSnap: string;
    unitPriceMinor: number;
    quantity: number;
    lineTotalMinor: number;
  }>;
}

const DB_TO_SHARED_STATUS: Record<ApiOrderRecord["status"], SharedOrderStatus> = {
  NEW: "New",
  ACCEPTED: "Accepted",
  PREPARING: "Preparing",
  READY: "Ready",
  OUT_FOR_DELIVERY: "Out for Delivery",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
};

const SHARED_TO_DB_STATUS: Record<SharedOrderStatus, ApiOrderRecord["status"]> = {
  New: "NEW",
  Accepted: "ACCEPTED",
  Preparing: "PREPARING",
  Ready: "READY",
  "Out for Delivery": "OUT_FOR_DELIVERY",
  Completed: "COMPLETED",
  Cancelled: "CANCELLED",
};

export function toDbOrderStatus(status: SharedOrderStatus): ApiOrderRecord["status"] {
  return SHARED_TO_DB_STATUS[status];
}

export function mapApiOrderToSharedOrder(o: ApiOrderRecord): SharedOrder {
  const addr = o.deliveryAddressSnap;
  const formattedAddress = addr
    ? [addr.streetLine1, addr.streetLine2, addr.city, addr.state, addr.postalCode]
        .filter(Boolean)
        .join(", ")
    : undefined;

  return {
    id: o.id,
    orderNumber: o.orderNumber,
    customerId: o.customerId ?? "guest",
    customerName: o.customerName,
    customerEmail: o.customerEmail,
    customerPhone: o.customerPhone,
    orderType: o.fulfillmentType === "PICKUP" ? "Pickup" : "Delivery",
    pickupLocation:
      o.fulfillmentType === "PICKUP" && o.location
        ? `${o.location.name}${o.location.address ? ` · ${o.location.address}` : ""}`
        : undefined,
    deliveryAddress: formattedAddress,
    receivedTime: new Date(o.createdAt).toLocaleTimeString("en-IN", {
      hour: "numeric",
      minute: "2-digit",
    }),
    requiredTime: o.scheduledTime || o.estimatedReadyLabel || "As scheduled",
    scheduledDate: o.scheduledDate || new Date(o.createdAt).toISOString().split("T")[0],
    dateGroup: "Today",
    priority: "Normal",
    items: o.items.map((item) => ({
      productId: item.productId,
      name: item.productNameSnap,
      image:
        "https://images.unsplash.com/photo-1586444248902-2f64eddc13df?auto=format&fit=crop&w=400&q=80",
      quantity: item.quantity,
      price: item.unitPriceMinor / 100,
    })),
    subtotal: o.subtotalMinor / 100,
    deliveryFee: o.deliveryFeeMinor / 100,
    total: o.totalMinor / 100,
    status: DB_TO_SHARED_STATUS[o.status],
    assignedDriver: o.assignedDriverName ?? undefined,
    specialInstructions: o.specialInstructions ?? undefined,
    paymentMethod: `INR (${o.paymentStatus})`,
  };
}

export function mapApiOrderToAdminOrder(o: ApiOrderRecord): AdminOrder {
  const shared = mapApiOrderToSharedOrder(o);
  const statusMap: Record<ApiOrderRecord["status"], AdminOrderStatus> = {
    NEW: "Pending",
    ACCEPTED: "Pending",
    PREPARING: "Baking",
    READY: "Ready for Pickup",
    OUT_FOR_DELIVERY: "Out for Delivery",
    COMPLETED: "Completed",
    CANCELLED: "Cancelled",
  };
  return {
    id: o.id,
    orderNumber: `#${o.orderNumber}`,
    customerName: o.customerName,
    customerEmail: o.customerEmail,
    customerPhone: o.customerPhone,
    fulfillment: o.fulfillmentType === "PICKUP" ? "pickup" : "delivery",
    locationName: o.location?.name,
    deliveryAddress: shared.deliveryAddress,
    scheduledDate: shared.scheduledDate,
    scheduledTime: shared.requiredTime,
    items: shared.items.map((i) => ({
      productId: i.productId,
      name: i.name,
      quantity: i.quantity,
      price: i.price,
    })),
    subtotal: shared.subtotal,
    deliveryFee: shared.deliveryFee,
    total: shared.total,
    status: statusMap[o.status],
    notes: shared.specialInstructions,
    createdAt: shared.receivedTime,
  };
}
