import { FulfillmentType, ProductCategory } from "./bakery";

export type OrderStatus =
  | "Pending"
  | "Baking"
  | "Ready for Pickup"
  | "Out for Delivery"
  | "Completed"
  | "Cancelled";

export interface AdminOrderItem {
  productId: string;
  name: string;
  quantity: number;
  price: number;
}

export interface AdminOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  fulfillment: FulfillmentType;
  locationName?: string;
  deliveryAddress?: string;
  scheduledDate: string;
  scheduledTime: string;
  items: AdminOrderItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  status: OrderStatus;
  notes?: string;
  createdAt: string;
}

export interface AdminCategory {
  id: string;
  name: ProductCategory | string;
  slug: string;
  description: string;
  image: string;
  active: boolean;
  displayOrder: number;
}

export interface InventoryItem {
  productId: string;
  name: string;
  category: string;
  image: string;
  sku: string;
  stockQty: number;
  reorderLevel: number;
  dailyBatchSize: number;
  lastBaked: string;
}

export interface CustomerProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  location: string;
  totalOrders: number;
  totalSpent: number;
  lastOrderDate: string;
  favoriteItem: string;
  tier: "Regular" | "VIP" | "New";
}

export interface DeliverySettings {
  freeDeliveryThreshold: number;
  standardDeliveryFee: number;
  expressDeliveryFee: number;
  maxDailyOrders: number;
  pickupEnabled: boolean;
  deliveryEnabled: boolean;
  timeSlots: Array<{
    id: string;
    label: string;
    active: boolean;
    capacity: number;
  }>;
}

export interface PromotionOffer {
  id: string;
  code: string;
  title: string;
  discountType: "percentage" | "fixed";
  discountValue: number;
  minOrder: number;
  active: boolean;
  expiresAt: string;
  usageCount: number;
}

export interface CMSBanner {
  id: string;
  page: "Home" | "Menu" | "About" | "Contact" | "Order";
  eyebrow: string;
  headline: string;
  subheadline: string;
  ctaText: string;
  active: boolean;
}

export interface CMSPageBlock {
  id: string;
  pageName: string;
  sectionTitle: string;
  body: string;
  lastUpdated: string;
}

export type InquiryStatus = "New" | "Replied" | "Archived";

export interface AdminInquiry {
  id: string;
  name: string;
  email: string;
  phone?: string;
  topic: string;
  message: string;
  status: InquiryStatus;
  createdAt: string;
}

export interface NewsletterSubscriber {
  id: string;
  email: string;
  subscribedAt: string;
  source: "Homepage" | "Footer" | "Checkout";
}

export interface StoreSettings {
  bakeryName: string;
  tagline: string;
  adminName: string;
  adminEmail: string;
  adminRole: string;
  announcementText: string;
  acceptingOrders: boolean;
  morningBakeTime: string;
  currencySymbol: string;
}

export interface DailySalesPoint {
  date: string;
  sales: number;
  orders: number;
}
