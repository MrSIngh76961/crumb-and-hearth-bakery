import {
  AdminCategory,
  AdminInquiry,
  AdminOrder,
  CMSBanner,
  CMSPageBlock,
  CustomerProfile,
  DailySalesPoint,
  DeliverySettings,
  InventoryItem,
  NewsletterSubscriber,
  PromotionOffer,
  StoreSettings,
} from "@/types/admin";
import { PRODUCTS } from "./products";

export const SALES_CHART_7D: DailySalesPoint[] = [
  { date: "Nov 20", sales: 340, orders: 19 },
  { date: "Nov 21", sales: 510, orders: 28 },
  { date: "Nov 22", sales: 390, orders: 22 },
  { date: "Nov 23", sales: 640, orders: 35 },
  { date: "Nov 24", sales: 545, orders: 31 },
  { date: "Nov 25", sales: 865, orders: 44 },
  { date: "Nov 26", sales: 842.5, orders: 48 },
];

export const INITIAL_ORDERS: AdminOrder[] = [
  {
    id: "ord-1",
    orderNumber: "#CH-1048",
    customerName: "Claire Beaumont",
    customerEmail: "claire.beaumont@example.com",
    customerPhone: "+1 (212) 555-0142",
    fulfillment: "pickup",
    locationName: "The Hearth House",
    scheduledDate: "2026-11-26",
    scheduledTime: "8:30 AM – 9:30 AM",
    items: [
      {
        productId: "bread-country-sourdough",
        name: "Heritage Country Sourdough",
        quantity: 2,
        price: 11.5,
      },
      {
        productId: "pastry-cultured-croissant",
        name: "Cultured Butter Croissant",
        quantity: 1,
        price: 5.75,
      },
    ],
    subtotal: 28.75,
    deliveryFee: 0,
    total: 28.75,
    status: "Ready for Pickup",
    notes: "Please slice one sourdough loaf.",
    createdAt: "Today, 7:15 AM",
  },
  {
    id: "ord-2",
    orderNumber: "#CH-1047",
    customerName: "James Miller",
    customerEmail: "james.miller@example.com",
    customerPhone: "+1 (212) 555-0177",
    fulfillment: "delivery",
    deliveryAddress: "124 Mercer Street, Apt 4B, New York, NY 10012",
    scheduledDate: "2026-11-26",
    scheduledTime: "10:00 AM – 11:00 AM",
    items: [
      {
        productId: "cake-hazelnut-praline",
        name: "Piedmont Hazelnut Praline Torte",
        quantity: 1,
        price: 48.0,
      },
    ],
    subtotal: 48.0,
    deliveryFee: 7.5,
    total: 55.5,
    status: "Baking",
    notes: "Include a handwritten anniversary card.",
    createdAt: "Today, 7:42 AM",
  },
  {
    id: "ord-3",
    orderNumber: "#CH-1046",
    customerName: "Sophie Turner",
    customerEmail: "sophie.turner@example.com",
    customerPhone: "+1 (212) 555-0198",
    fulfillment: "pickup",
    locationName: "The Conservatory",
    scheduledDate: "2026-11-26",
    scheduledTime: "10:00 AM – 11:00 AM",
    items: [
      {
        productId: "pastry-pain-au-chocolat",
        name: "Valrhona Pain au Chocolat",
        quantity: 2,
        price: 6.5,
      },
      {
        productId: "bev-cortado",
        name: "Hearth Signature Cortado",
        quantity: 1,
        price: 5.25,
      },
    ],
    subtotal: 18.25,
    deliveryFee: 0,
    total: 18.25,
    status: "Completed",
    createdAt: "Today, 8:05 AM",
  },
  {
    id: "ord-4",
    orderNumber: "#CH-1045",
    customerName: "Ethan Brooks",
    customerEmail: "ethan.brooks@example.com",
    customerPhone: "+1 (212) 555-0115",
    fulfillment: "delivery",
    deliveryAddress: "48 Laight Street, Suite 2A, New York, NY 10013",
    scheduledDate: "2026-11-26",
    scheduledTime: "11:30 AM – 1:00 PM",
    items: [
      {
        productId: "pastry-cardamom-morning-bun",
        name: "Swedish Cardamom Knot",
        quantity: 4,
        price: 6.25,
      },
      {
        productId: "bread-country-sourdough",
        name: "Heritage Country Sourdough",
        quantity: 1,
        price: 11.5,
      },
    ],
    subtotal: 36.5,
    deliveryFee: 7.5,
    total: 44.0,
    status: "Out for Delivery",
    createdAt: "Today, 8:20 AM",
  },
  {
    id: "ord-5",
    orderNumber: "#CH-1044",
    customerName: "Olivia Carter",
    customerEmail: "olivia.carter@example.com",
    customerPhone: "+1 (212) 555-0164",
    fulfillment: "pickup",
    locationName: "The Hearth House",
    scheduledDate: "2026-11-25",
    scheduledTime: "8:30 AM – 9:30 AM",
    items: [
      {
        productId: "dessert-dark-chocolate-tart",
        name: "Salted Caramel & Dark Ganache Tart",
        quantity: 3,
        price: 9.0,
      },
    ],
    subtotal: 27.0,
    deliveryFee: 0,
    total: 27.0,
    status: "Completed",
    createdAt: "Yesterday, 4:20 PM",
  },
];

export const INITIAL_CATEGORIES: AdminCategory[] = [
  {
    id: "cat-1",
    name: "Artisan Breads",
    slug: "artisan-breads",
    description: "36-hour naturally leavened sourdoughs and stone-milled loaves.",
    image:
      "https://images.unsplash.com/photo-1586444248902-2f64eddc13df?auto=format&fit=crop&w=600&q=80",
    active: true,
    displayOrder: 1,
  },
  {
    id: "cat-2",
    name: "Croissants & Pastries",
    slug: "croissants-pastries",
    description: "27-layer French AOP cultured-butter viennoiserie.",
    image:
      "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=600&q=80",
    active: true,
    displayOrder: 2,
  },
  {
    id: "cat-3",
    name: "Cakes",
    slug: "cakes",
    description: "Celebration tortes, burnt Basque cheesecakes, and entremets.",
    image:
      "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=600&q=80",
    active: true,
    displayOrder: 3,
  },
  {
    id: "cat-4",
    name: "Cookies",
    slug: "cookies",
    description: "Brown-butter chocolate chunk cookies and soft amaretti.",
    image:
      "https://images.unsplash.com/photo-1499636136210-6f4ee915583e?auto=format&fit=crop&w=600&q=80",
    active: true,
    displayOrder: 4,
  },
  {
    id: "cat-5",
    name: "Desserts",
    slug: "desserts",
    description: "Individual tarts, Paris-Brest, and seasonal fruit galettes.",
    image:
      "https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=600&q=80",
    active: true,
    displayOrder: 5,
  },
  {
    id: "cat-6",
    name: "Beverages",
    slug: "beverages",
    description: "Single-origin espresso, cardamom chai, and drinking chocolate.",
    image:
      "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=600&q=80",
    active: true,
    displayOrder: 6,
  },
];

export const INITIAL_INVENTORY: InventoryItem[] = PRODUCTS.map((p, idx) => ({
  productId: p.id,
  name: p.name,
  category: p.category,
  image: p.image,
  sku: `CH-${101 + idx}`,
  stockQty:
    p.availability === "Limited Batch"
      ? 4 + (idx % 3)
      : p.availability === "Pre-Order Only"
        ? 3
        : 18 + (idx % 12),
  reorderLevel: 8,
  dailyBatchSize: 24,
  lastBaked: p.bakeTime ?? "7:00 AM",
}));

export const INITIAL_CUSTOMERS: CustomerProfile[] = [
  {
    id: "cust-1",
    name: "Claire Beaumont",
    email: "claire.beaumont@example.com",
    phone: "+1 (212) 555-0142",
    location: "West Village, NY",
    totalOrders: 14,
    totalSpent: 486.5,
    lastOrderDate: "Nov 26, 2026",
    favoriteItem: "Heritage Country Sourdough",
    tier: "VIP",
  },
  {
    id: "cust-2",
    name: "Marcus Vance",
    email: "marcus.vance@example.com",
    phone: "+1 (212) 555-0177",
    location: "SoHo, NY",
    totalOrders: 9,
    totalSpent: 342.0,
    lastOrderDate: "Nov 25, 2026",
    favoriteItem: "Cultured Butter Croissant",
    tier: "VIP",
  },
  {
    id: "cust-3",
    name: "Elena & Julian Ross",
    email: "elena.ross@example.com",
    phone: "+1 (212) 555-0198",
    location: "Tribeca, NY",
    totalOrders: 6,
    totalSpent: 294.75,
    lastOrderDate: "Nov 23, 2026",
    favoriteItem: "Piedmont Hazelnut Praline Torte",
    tier: "Regular",
  },
  {
    id: "cust-4",
    name: "Soren Lindqvist",
    email: "soren@lindqviststudio.com",
    phone: "+1 (212) 555-0115",
    location: "Nolita, NY",
    totalOrders: 2,
    totalSpent: 84.5,
    lastOrderDate: "Nov 25, 2026",
    favoriteItem: "Swedish Cardamom Knot",
    tier: "New",
  },
];

export const INITIAL_DELIVERY_SETTINGS: DeliverySettings = {
  freeDeliveryThreshold: 55,
  standardDeliveryFee: 7.5,
  expressDeliveryFee: 14.0,
  maxDailyOrders: 80,
  pickupEnabled: true,
  deliveryEnabled: true,
  timeSlots: [
    { id: "slot-1", label: "7:30 AM – 8:30 AM", active: true, capacity: 15 },
    { id: "slot-2", label: "8:30 AM – 9:30 AM", active: true, capacity: 20 },
    { id: "slot-3", label: "10:00 AM – 11:00 AM", active: true, capacity: 20 },
    { id: "slot-4", label: "11:30 AM – 1:00 PM", active: true, capacity: 15 },
    { id: "slot-5", label: "1:30 PM – 3:00 PM", active: true, capacity: 15 },
    { id: "slot-6", label: "3:30 PM – 5:00 PM", active: false, capacity: 10 },
  ],
};

export const INITIAL_PROMOTIONS: PromotionOffer[] = [
  {
    id: "promo-1",
    code: "MORNING15",
    title: "Early Morning Pastry Box",
    discountType: "percentage",
    discountValue: 15,
    minOrder: 30,
    active: true,
    expiresAt: "Dec 31, 2026",
    usageCount: 42,
  },
  {
    id: "promo-2",
    code: "HEARTH10",
    title: "First Online Order Welcome",
    discountType: "fixed",
    discountValue: 10,
    minOrder: 45,
    active: true,
    expiresAt: "Jan 15, 2027",
    usageCount: 29,
  },
  {
    id: "promo-3",
    code: "HOLIDAYCAKE",
    title: "Winter Celebration Torte Offer",
    discountType: "percentage",
    discountValue: 10,
    minOrder: 40,
    active: false,
    expiresAt: "Dec 26, 2026",
    usageCount: 11,
  },
];

export const INITIAL_CMS_BANNERS: CMSBanner[] = [
  {
    id: "ban-1",
    page: "Home",
    eyebrow: "Artisan Bakery",
    headline: "Freshly Baked, Always Made with Love.",
    subheadline:
      "Artisan breads, decadent pastries and celebration cakes — crafted daily with stone-milled grains.",
    ctaText: "Explore Our Menu",
    active: true,
  },
  {
    id: "ban-2",
    page: "Menu",
    eyebrow: "Our Menu",
    headline: "The Daily Bakehouse Menu",
    subheadline:
      "Artisan breads, decadent pastries, celebration cakes and more — freshly baked for every occasion.",
    ctaText: "View Today's Specials",
    active: true,
  },
  {
    id: "ban-3",
    page: "About",
    eyebrow: "Artisan Bakery",
    headline: "Baked with Passion, Shared with Love.",
    subheadline:
      "Freshly baked sourdoughs, laminated pastries, and handcrafted treats—made daily with unhurried care.",
    ctaText: "Explore Our Menu",
    active: true,
  },
];

export const INITIAL_CMS_PAGES: CMSPageBlock[] = [
  {
    id: "pg-1",
    pageName: "Homepage · Our Story",
    sectionTitle: "A Neighborhood Bakery with a Big Heart.",
    body: "Crumb & Hearth was born from a simple love for honest, handcrafted baking. What started as a single stone hearth on Bleecker Street has grown into a beloved neighborhood destination.",
    lastUpdated: "Nov 25, 2026",
  },
  {
    id: "pg-2",
    pageName: "About · Heritage",
    sectionTitle: "Rooted in Fire, Flour, and Unhurried Time.",
    body: "Every sourdough boule travels through four unhurried stages over 36 hours before reaching your table.",
    lastUpdated: "Nov 24, 2026",
  },
];

export const INITIAL_INQUIRIES: AdminInquiry[] = [
  {
    id: "inq-1",
    name: "Sophia Sterling",
    email: "sophia.sterling@example.com",
    phone: "+1 (212) 555-0161",
    topic: "Custom Celebration Cake",
    message:
      "We are hosting an intimate 25-guest rehearsal dinner in SoHo next Saturday and would love a two-tier Piedmont Hazelnut Praline cake.",
    status: "New",
    createdAt: "Today, 8:12 AM",
  },
  {
    id: "inq-2",
    name: "Julian Mercer",
    email: "jmercer@architectural.co",
    phone: "+1 (212) 555-0133",
    topic: "Catering & Private Events",
    message:
      "Looking to set up a recurring Friday morning pastry box (30 croissants + 2 coffee urns) for our studio team.",
    status: "Replied",
    createdAt: "Yesterday, 2:45 PM",
  },
];

export const INITIAL_SUBSCRIBERS: NewsletterSubscriber[] = [
  {
    id: "sub-1",
    email: "claire.beaumont@example.com",
    subscribedAt: "Nov 24, 2026",
    source: "Homepage",
  },
  {
    id: "sub-2",
    email: "marcus.vance@example.com",
    subscribedAt: "Nov 22, 2026",
    source: "Footer",
  },
  {
    id: "sub-3",
    email: "elena.ross@example.com",
    subscribedAt: "Nov 20, 2026",
    source: "Checkout",
  },
];

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  bakeryName: "Crumb & Hearth",
  tagline: "Freshly Baked, Always Made with Love.",
  adminName: "Henri Delacroix",
  adminEmail: "admin@crumbandhearth.com",
  adminRole: "Master Boulanger & Admin",
  announcementText:
    "Morning hearth bakes daily at 7:00 AM · Complimentary local delivery over $55",
  acceptingOrders: true,
  morningBakeTime: "7:00 AM",
  currencySymbol: "$",
};
