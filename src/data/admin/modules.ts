import { PRODUCTS } from "@/data/products";
import { LOCATIONS } from "@/data/locations";
import { TESTIMONIALS } from "@/data/testimonials";
import { FAQS } from "@/data/faqs";
import { ProductCategory, Testimonial, FAQItem } from "@/types/bakery";

export interface AdminProductItem {
  id: string;
  sku: string;
  name: string;
  category: ProductCategory;
  description: string;
  price: number;
  salePrice?: number;
  image: string;
  stock: number;
  available: boolean;
  bestseller: boolean;
  featured: boolean;
}

export const INITIAL_ADMIN_PRODUCTS: AdminProductItem[] = PRODUCTS.map(
  (p, idx) => ({
    id: p.id,
    sku: `CH-${1001 + idx}`,
    name: p.name,
    category: p.category,
    description: p.shortDescription,
    price: p.price,
    salePrice: idx % 5 === 0 ? Number((p.price * 0.9).toFixed(2)) : undefined,
    image: p.image,
    stock:
      p.availability === "Sold Out"
        ? 0
        : p.availability === "Limited Batch"
          ? 4 + (idx % 2)
          : 16 + (idx % 14),
    available: p.availability !== "Sold Out",
    bestseller: Boolean(p.bestSeller),
    featured: Boolean(p.featured),
  })
);

export interface AdminCategoryRecord {
  id: string;
  name: string;
  description: string;
  image: string;
  active: boolean;
  productCount: number;
}

export const INITIAL_ADMIN_CATEGORIES: AdminCategoryRecord[] = [
  {
    id: "cat-breads",
    name: "Artisan Breads",
    description: "36-hour naturally leavened sourdoughs and stone-milled loaves.",
    image:
      "https://images.unsplash.com/photo-1586444248902-2f64eddc13df?auto=format&fit=crop&w=600&q=80",
    active: true,
    productCount: PRODUCTS.filter((p) => p.category === "Artisan Breads").length,
  },
  {
    id: "cat-pastries",
    name: "Croissants & Pastries",
    description: "27-layer French AOP cultured-butter viennoiserie.",
    image:
      "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=600&q=80",
    active: true,
    productCount: PRODUCTS.filter((p) => p.category === "Croissants & Pastries")
      .length,
  },
  {
    id: "cat-cakes",
    name: "Cakes",
    description: "Celebration tortes, burnt Basque cheesecakes, and entremets.",
    image:
      "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=600&q=80",
    active: true,
    productCount: PRODUCTS.filter((p) => p.category === "Cakes").length,
  },
  {
    id: "cat-cookies",
    name: "Cookies",
    description: "Brown-butter chocolate chunk cookies and soft amaretti.",
    image:
      "https://images.unsplash.com/photo-1499636136210-6f4ee915583e?auto=format&fit=crop&w=600&q=80",
    active: true,
    productCount: PRODUCTS.filter((p) => p.category === "Cookies").length,
  },
  {
    id: "cat-desserts",
    name: "Desserts",
    description: "Individual tarts, Paris-Brest, and seasonal fruit galettes.",
    image:
      "https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=600&q=80",
    active: true,
    productCount: PRODUCTS.filter((p) => p.category === "Desserts").length,
  },
  {
    id: "cat-beverages",
    name: "Beverages",
    description: "Single-origin espresso, cardamom chai, and drinking chocolate.",
    image:
      "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=600&q=80",
    active: true,
    productCount: PRODUCTS.filter((p) => p.category === "Beverages").length,
  },
];

export interface StockAdjustmentLog {
  id: string;
  productName: string;
  change: number;
  reason: string;
  updatedBy: string;
  timestamp: string;
}

export const INITIAL_STOCK_HISTORY: StockAdjustmentLog[] = [
  {
    id: "adj-1",
    productName: "Heritage Country Sourdough",
    change: +18,
    reason: "Morning hearth bake batch #1",
    updatedBy: "Henri Delacroix",
    timestamp: "Today, 6:45 AM",
  },
  {
    id: "adj-2",
    productName: "Nordic Seeded Dark Rye",
    change: -12,
    reason: "Walk-in & pre-order fulfillment",
    updatedBy: "System",
    timestamp: "Today, 9:10 AM",
  },
  {
    id: "adj-3",
    productName: "Cultured Butter Croissant",
    change: +24,
    reason: "Mid-morning tray restock",
    updatedBy: "Camille Laurent",
    timestamp: "Today, 9:30 AM",
  },
];

export interface AdminCustomerRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  totalOrders: number;
  totalSpent: number;
  registeredAt: string;
  tier: "VIP" | "Regular" | "New";
  orderHistory: Array<{
    orderNumber: string;
    date: string;
    total: number;
    status: string;
  }>;
}

export const INITIAL_CUSTOMERS: AdminCustomerRecord[] = [
  {
    id: "cust-1",
    name: "Claire Beaumont",
    email: "claire.beaumont@example.com",
    phone: "+1 (212) 555-0142",
    totalOrders: 14,
    totalSpent: 486.5,
    registeredAt: "Mar 12, 2025",
    tier: "VIP",
    orderHistory: [
      { orderNumber: "CH-1048", date: "Nov 27, 2026", total: 23.0, status: "Ready" },
      { orderNumber: "CH-1012", date: "Nov 19, 2026", total: 34.5, status: "Completed" },
    ],
  },
  {
    id: "cust-2",
    name: "James Miller",
    email: "james.miller@example.com",
    phone: "+1 (212) 555-0177",
    totalOrders: 9,
    totalSpent: 342.0,
    registeredAt: "Jun 04, 2025",
    tier: "VIP",
    orderHistory: [
      { orderNumber: "CH-1047", date: "Nov 27, 2026", total: 49.5, status: "Preparing" },
      { orderNumber: "CH-0998", date: "Nov 11, 2026", total: 48.0, status: "Completed" },
    ],
  },
  {
    id: "cust-3",
    name: "Sophie Turner",
    email: "sophie.turner@example.com",
    phone: "+1 (212) 555-0198",
    totalOrders: 6,
    totalSpent: 194.25,
    registeredAt: "Jan 18, 2026",
    tier: "Regular",
    orderHistory: [
      { orderNumber: "CH-1046", date: "Nov 27, 2026", total: 17.25, status: "Completed" },
    ],
  },
  {
    id: "cust-4",
    name: "Ethan Brooks",
    email: "ethan.brooks@example.com",
    phone: "+1 (212) 555-0115",
    totalOrders: 4,
    totalSpent: 158.0,
    registeredAt: "Sep 09, 2026",
    tier: "Regular",
    orderHistory: [
      { orderNumber: "CH-1045", date: "Nov 27, 2026", total: 44.0, status: "Out for Delivery" },
    ],
  },
  {
    id: "cust-5",
    name: "Nadia Patel",
    email: "nadia.patel@example.com",
    phone: "+1 (212) 555-0155",
    totalOrders: 1,
    totalSpent: 67.0,
    registeredAt: "Nov 27, 2026",
    tier: "New",
    orderHistory: [
      { orderNumber: "CH-1043", date: "Nov 27, 2026", total: 67.0, status: "Pending" },
    ],
  },
];

export interface AdminLocationRecord {
  id: string;
  name: string;
  subtitle: string;
  address: string;
  phone: string;
  email: string;
  image: string;
  active: boolean;
  openingHours: Record<string, string>;
}

export const INITIAL_ADMIN_LOCATIONS: AdminLocationRecord[] = LOCATIONS.map(
  (loc) => ({
    id: loc.id,
    name: loc.name,
    subtitle: loc.subtitle,
    address: `${loc.address}, ${loc.cityStateZip}`,
    phone: loc.phone,
    email: loc.email,
    image: loc.image,
    active: true,
    openingHours: {
      Monday: loc.hours[0].time,
      Tuesday: loc.hours[0].time,
      Wednesday: loc.hours[0].time,
      Thursday: loc.hours[0].time,
      Friday: loc.hours[0].time,
      Saturday: loc.hours[1].time,
      Sunday: loc.hours[2].time,
    },
  })
);

export interface DeliveryPickupConfig {
  pickupEnabled: boolean;
  deliveryEnabled: boolean;
  deliveryCharge: number;
  freeDeliveryThreshold: number;
  deliveryRadiusKm: number;
  minimumOrderAmount: number;
  estimatedDeliveryMinutes: string;
  timeSlots: Array<{ id: string; label: string; enabled: boolean }>;
}

export const INITIAL_DELIVERY_CONFIG: DeliveryPickupConfig = {
  pickupEnabled: true,
  deliveryEnabled: true,
  deliveryCharge: 7.5,
  freeDeliveryThreshold: 55,
  deliveryRadiusKm: 10,
  minimumOrderAmount: 15,
  estimatedDeliveryMinutes: "35 – 50 mins",
  timeSlots: [
    { id: "ts-1", label: "7:30 AM – 8:30 AM", enabled: true },
    { id: "ts-2", label: "8:30 AM – 9:30 AM", enabled: true },
    { id: "ts-3", label: "10:00 AM – 11:00 AM", enabled: true },
    { id: "ts-4", label: "11:30 AM – 1:00 PM", enabled: true },
    { id: "ts-5", label: "1:30 PM – 3:00 PM", enabled: true },
    { id: "ts-6", label: "3:30 PM – 5:00 PM", enabled: false },
  ],
};

export interface AdminPromotion {
  id: string;
  code: string;
  title: string;
  type: "percentage" | "fixed";
  value: number;
  minOrder: number;
  usageLimit: number;
  usageCount: number;
  startDate: string;
  expiryDate: string;
  active: boolean;
}

export const INITIAL_ADMIN_PROMOTIONS: AdminPromotion[] = [
  {
    id: "promo-1",
    code: "MORNING15",
    title: "Early Morning Pastry Box",
    type: "percentage",
    value: 15,
    minOrder: 30,
    usageLimit: 100,
    usageCount: 42,
    startDate: "2026-11-01",
    expiryDate: "2026-12-31",
    active: true,
  },
  {
    id: "promo-2",
    code: "HEARTH10",
    title: "First Online Order Welcome",
    type: "fixed",
    value: 10,
    minOrder: 45,
    usageLimit: 200,
    usageCount: 68,
    startDate: "2026-10-15",
    expiryDate: "2027-01-15",
    active: true,
  },
  {
    id: "promo-3",
    code: "AUTUMN20",
    title: "Harvest Loaf Weekend",
    type: "percentage",
    value: 20,
    minOrder: 50,
    usageLimit: 50,
    usageCount: 50,
    startDate: "2026-10-01",
    expiryDate: "2026-11-15",
    active: false,
  },
];

export interface CMSBannerRecord {
  id: string;
  title: string;
  subtitle: string;
  ctaText: string;
  image: string;
  published: boolean;
}

export interface CMSPageRecord {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  published: boolean;
  updatedAt: string;
}

export const INITIAL_CMS_BANNERS: CMSBannerRecord[] = [
  {
    id: "b-1",
    title: "Freshly Baked, Always Made with Love.",
    subtitle: "Homepage primary hero showcase with local sourdough photography.",
    ctaText: "Explore Our Menu",
    image: "/home%20hero.png",
    published: true,
  },
  {
    id: "b-2",
    title: "The Daily Bakehouse Menu",
    subtitle: "Menu page hero highlighting French cultured-butter croissants.",
    ctaText: "Order Online",
    image:
      "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=1000&q=80",
    published: true,
  },
];

export const INITIAL_CMS_PAGES: CMSPageRecord[] = [
  {
    id: "pg-home",
    title: "Homepage",
    slug: "/",
    excerpt: "Hero, Shop by Category, Featured Creations, Story & Locations.",
    published: true,
    updatedAt: "Nov 26, 2026",
  },
  {
    id: "pg-about",
    title: "About Us",
    slug: "/about",
    excerpt: "Our story, philosophy, bakers, and bakehouse gallery.",
    published: true,
    updatedAt: "Nov 25, 2026",
  },
  {
    id: "pg-contact",
    title: "Contact & Locations",
    slug: "/contact",
    excerpt: "Inquiry form, bakehouse cards, and FAQ accordion.",
    published: true,
    updatedAt: "Nov 25, 2026",
  },
];

export const INITIAL_CMS_TESTIMONIALS: Array<
  Testimonial & { published: boolean }
> = TESTIMONIALS.map((t) => ({ ...t, published: true }));

export const INITIAL_CMS_FAQS: Array<FAQItem & { published: boolean }> =
  FAQS.map((f) => ({ ...f, published: true }));

export const REPORT_CATEGORY_REVENUE = [
  { category: "Artisan Breads", revenue: 4280, orders: 215 },
  { category: "Croissants & Pastries", revenue: 3940, orders: 310 },
  { category: "Cakes", revenue: 3420, orders: 74 },
  { category: "Desserts", revenue: 1620, orders: 145 },
  { category: "Cookies", revenue: 1180, orders: 164 },
  { category: "Beverages", revenue: 980, orders: 178 },
];

export const REPORT_FULFILLMENT_SPLIT = [
  { name: "Bakery Pickup", value: 64, revenue: 9868 },
  { name: "Home Delivery", value: 36, revenue: 5552 },
];
