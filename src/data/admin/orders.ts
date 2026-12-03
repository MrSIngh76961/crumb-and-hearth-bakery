export type RecentOrderStatus =
  | "Pending"
  | "Preparing"
  | "Ready"
  | "Out for Delivery"
  | "Completed"
  | "Cancelled";

export interface OrderLineItem {
  productId: string;
  name: string;
  image: string;
  quantity: number;
  price: number;
}

export interface RecentOrderRecord {
  id: string;
  orderNumber: string;
  customer: string;
  email: string;
  phone: string;
  orderType: "Pickup" | "Delivery";
  pickupLocation?: string;
  deliveryAddress?: string;
  scheduledDate: string;
  scheduledTime: string;
  dateGroup: "Today" | "Yesterday" | "Earlier";
  items: OrderLineItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  status: RecentOrderStatus;
  time: string;
  itemsSummary: string;
  notes?: string;
}

export const ALL_ORDERS: RecentOrderRecord[] = [
  {
    id: "ord-1048",
    orderNumber: "CH-1048",
    customer: "Claire Beaumont",
    email: "claire.beaumont@example.com",
    phone: "+1 (212) 555-0142",
    orderType: "Pickup",
    pickupLocation: "The Hearth House · 214 Bleecker St, NY",
    scheduledDate: "Nov 27, 2026",
    scheduledTime: "8:30 AM – 9:30 AM",
    dateGroup: "Today",
    items: [
      {
        productId: "bread-country-sourdough",
        name: "Heritage Country Sourdough",
        image:
          "https://images.unsplash.com/photo-1586444248902-2f64eddc13df?auto=format&fit=crop&w=400&q=80",
        quantity: 2,
        price: 11.5,
      },
    ],
    subtotal: 23.0,
    deliveryFee: 0,
    total: 23.0,
    status: "Ready",
    time: "8:30 AM",
    itemsSummary: "2× Heritage Country Sourdough",
    notes: "Please slice one loaf for toast.",
  },
  {
    id: "ord-1047",
    orderNumber: "CH-1047",
    customer: "James Miller",
    email: "james.miller@example.com",
    phone: "+1 (212) 555-0177",
    orderType: "Delivery",
    deliveryAddress: "124 Mercer Street, Apt 4B, New York, NY 10012",
    scheduledDate: "Nov 27, 2026",
    scheduledTime: "10:00 AM – 11:00 AM",
    dateGroup: "Today",
    items: [
      {
        productId: "cake-burnt-basque",
        name: "San Sebastián Burnt Cheesecake",
        image:
          "https://images.unsplash.com/photo-1519915028121-7d3463d20b13?auto=format&fit=crop&w=400&q=80",
        quantity: 1,
        price: 42.0,
      },
    ],
    subtotal: 42.0,
    deliveryFee: 7.5,
    total: 49.5,
    status: "Preparing",
    time: "9:15 AM",
    itemsSummary: "1× San Sebastián Burnt Cheesecake",
    notes: "Ring intercom 4B on arrival.",
  },
  {
    id: "ord-1046",
    orderNumber: "CH-1046",
    customer: "Sophie Turner",
    email: "sophie.turner@example.com",
    phone: "+1 (212) 555-0198",
    orderType: "Pickup",
    pickupLocation: "The Conservatory · 88 Crosby St, NY",
    scheduledDate: "Nov 27, 2026",
    scheduledTime: "8:00 AM – 9:00 AM",
    dateGroup: "Today",
    items: [
      {
        productId: "pastry-cultured-croissant",
        name: "Cultured Butter Croissant",
        image:
          "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=400&q=80",
        quantity: 3,
        price: 5.75,
      },
    ],
    subtotal: 17.25,
    deliveryFee: 0,
    total: 17.25,
    status: "Completed",
    time: "8:00 AM",
    itemsSummary: "3× Cultured Butter Croissant",
  },
  {
    id: "ord-1045",
    orderNumber: "CH-1045",
    customer: "Ethan Brooks",
    email: "ethan.brooks@example.com",
    phone: "+1 (212) 555-0115",
    orderType: "Delivery",
    deliveryAddress: "48 Laight Street, Suite 2A, New York, NY 10013",
    scheduledDate: "Nov 27, 2026",
    scheduledTime: "10:00 AM – 11:00 AM",
    dateGroup: "Today",
    items: [
      {
        productId: "pastry-cardamom-morning-bun",
        name: "Swedish Cardamom Knot",
        image:
          "https://images.unsplash.com/photo-1623334044303-241021148842?auto=format&fit=crop&w=400&q=80",
        quantity: 4,
        price: 6.25,
      },
      {
        productId: "bread-country-sourdough",
        name: "Heritage Country Sourdough",
        image:
          "https://images.unsplash.com/photo-1586444248902-2f64eddc13df?auto=format&fit=crop&w=400&q=80",
        quantity: 1,
        price: 11.5,
      },
    ],
    subtotal: 36.5,
    deliveryFee: 7.5,
    total: 44.0,
    status: "Out for Delivery",
    time: "10:00 AM",
    itemsSummary: "4× Swedish Cardamom Knot, 1× Country Sourdough",
  },
  {
    id: "ord-1044",
    orderNumber: "CH-1044",
    customer: "Olivia Carter",
    email: "olivia.carter@example.com",
    phone: "+1 (212) 555-0164",
    orderType: "Pickup",
    pickupLocation: "The Hearth House · 214 Bleecker St, NY",
    scheduledDate: "Nov 27, 2026",
    scheduledTime: "7:30 AM – 8:30 AM",
    dateGroup: "Today",
    items: [
      {
        productId: "dessert-dark-chocolate-tart",
        name: "Salted Caramel & Dark Ganache Tart",
        image:
          "https://images.unsplash.com/photo-1519915028121-7d3463d20b13?auto=format&fit=crop&w=400&q=80",
        quantity: 3,
        price: 9.0,
      },
    ],
    subtotal: 27.0,
    deliveryFee: 0,
    total: 27.0,
    status: "Completed",
    time: "7:45 AM",
    itemsSummary: "3× Salted Caramel & Dark Ganache Tart",
  },
  {
    id: "ord-1043",
    orderNumber: "CH-1043",
    customer: "Nadia Patel",
    email: "nadia.patel@example.com",
    phone: "+1 (212) 555-0155",
    orderType: "Delivery",
    deliveryAddress: "210 Lafayette Street, Fl 5, New York, NY 10012",
    scheduledDate: "Nov 27, 2026",
    scheduledTime: "11:30 AM – 1:00 PM",
    dateGroup: "Today",
    items: [
      {
        productId: "cake-hazelnut-praline",
        name: "Piedmont Hazelnut Praline Torte",
        image:
          "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=400&q=80",
        quantity: 1,
        price: 48.0,
      },
      {
        productId: "cookie-brown-butter-choc",
        name: "Brown Butter & Sea Salt Chocolate Cookie",
        image:
          "https://images.unsplash.com/photo-1499636136210-6f4ee915583e?auto=format&fit=crop&w=400&q=80",
        quantity: 4,
        price: 4.75,
      },
    ],
    subtotal: 67.0,
    deliveryFee: 0,
    total: 67.0,
    status: "Pending",
    time: "11:30 AM",
    itemsSummary: "1× Hazelnut Praline Torte, 4× Brown Butter Cookie",
    notes: "Include birthday candle & gift card.",
  },
  {
    id: "ord-1042",
    orderNumber: "CH-1042",
    customer: "Lucas Moretti",
    email: "lucas.moretti@example.com",
    phone: "+1 (212) 555-0181",
    orderType: "Pickup",
    pickupLocation: "The Conservatory · 88 Crosby St, NY",
    scheduledDate: "Nov 26, 2026",
    scheduledTime: "1:30 PM – 3:00 PM",
    dateGroup: "Yesterday",
    items: [
      {
        productId: "bread-rosemary-focaccia",
        name: "Ligurian Olive & Rosemary Focaccia",
        image:
          "https://images.unsplash.com/photo-1549931319-a545dcf3bc73?auto=format&fit=crop&w=400&q=80",
        quantity: 2,
        price: 10.5,
      },
      {
        productId: "bev-cortado",
        name: "Hearth Signature Cortado",
        image:
          "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=400&q=80",
        quantity: 2,
        price: 5.25,
      },
    ],
    subtotal: 31.5,
    deliveryFee: 0,
    total: 31.5,
    status: "Completed",
    time: "1:45 PM",
    itemsSummary: "2× Olive & Rosemary Focaccia, 2× Cortado",
  },
  {
    id: "ord-1041",
    orderNumber: "CH-1041",
    customer: "Hannah Abbott",
    email: "hannah.abbott@example.com",
    phone: "+1 (212) 555-0129",
    orderType: "Delivery",
    deliveryAddress: "75 Greene Street, Apt 6C, New York, NY 10012",
    scheduledDate: "Nov 26, 2026",
    scheduledTime: "8:30 AM – 9:30 AM",
    dateGroup: "Yesterday",
    items: [
      {
        productId: "pastry-pain-au-chocolat",
        name: "Valrhona Pain au Chocolat",
        image:
          "https://images.unsplash.com/photo-1530610476181-d83430b64dcd?auto=format&fit=crop&w=400&q=80",
        quantity: 6,
        price: 6.5,
      },
    ],
    subtotal: 39.0,
    deliveryFee: 7.5,
    total: 46.5,
    status: "Completed",
    time: "8:45 AM",
    itemsSummary: "6× Valrhona Pain au Chocolat",
  },
  {
    id: "ord-1040",
    orderNumber: "CH-1040",
    customer: "Daniel Kim",
    email: "daniel.kim@example.com",
    phone: "+1 (212) 555-0174",
    orderType: "Pickup",
    pickupLocation: "The Hearth House · 214 Bleecker St, NY",
    scheduledDate: "Nov 26, 2026",
    scheduledTime: "3:30 PM – 5:00 PM",
    dateGroup: "Yesterday",
    items: [
      {
        productId: "bread-seeded-rye",
        name: "Nordic Seeded Dark Rye",
        image:
          "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=400&q=80",
        quantity: 2,
        price: 12.0,
      },
    ],
    subtotal: 24.0,
    deliveryFee: 0,
    total: 24.0,
    status: "Cancelled",
    time: "3:30 PM",
    itemsSummary: "2× Nordic Seeded Dark Rye",
    notes: "Customer requested cancellation due to travel.",
  },
  {
    id: "ord-1039",
    orderNumber: "CH-1039",
    customer: "Soren Lindqvist",
    email: "soren@lindqviststudio.com",
    phone: "+1 (212) 555-0111",
    orderType: "Delivery",
    deliveryAddress: "145 Mulberry Street, Studio 3, New York, NY 10013",
    scheduledDate: "Nov 25, 2026",
    scheduledTime: "10:00 AM – 11:00 AM",
    dateGroup: "Earlier",
    items: [
      {
        productId: "pastry-cultured-croissant",
        name: "Cultured Butter Croissant",
        image:
          "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=400&q=80",
        quantity: 8,
        price: 5.75,
      },
      {
        productId: "bev-spiced-chai",
        name: "Single-Estate Cardamom Chai",
        image:
          "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=400&q=80",
        quantity: 4,
        price: 5.75,
      },
    ],
    subtotal: 69.0,
    deliveryFee: 0,
    total: 69.0,
    status: "Completed",
    time: "10:15 AM",
    itemsSummary: "8× Croissant, 4× Cardamom Chai",
  },
  {
    id: "ord-1038",
    orderNumber: "CH-1038",
    customer: "Amelia Vance",
    email: "amelia.vance@example.com",
    phone: "+1 (212) 555-0138",
    orderType: "Pickup",
    pickupLocation: "The Conservatory · 88 Crosby St, NY",
    scheduledDate: "Nov 25, 2026",
    scheduledTime: "11:30 AM – 1:00 PM",
    dateGroup: "Earlier",
    items: [
      {
        productId: "dessert-vanilla-paris-brest",
        name: "Hazelnut Praline Paris-Brest",
        image:
          "https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=400&q=80",
        quantity: 4,
        price: 9.5,
      },
    ],
    subtotal: 38.0,
    deliveryFee: 0,
    total: 38.0,
    status: "Completed",
    time: "12:00 PM",
    itemsSummary: "4× Hazelnut Praline Paris-Brest",
  },
  {
    id: "ord-1037",
    orderNumber: "CH-1037",
    customer: "Mateo Rivera",
    email: "mateo.rivera@example.com",
    phone: "+1 (212) 555-0192",
    orderType: "Delivery",
    deliveryAddress: "302 West 12th Street, Apt 1A, New York, NY 10014",
    scheduledDate: "Nov 24, 2026",
    scheduledTime: "8:30 AM – 9:30 AM",
    dateGroup: "Earlier",
    items: [
      {
        productId: "cookie-espresso-shortbread",
        name: "Espresso & Rye Shortbread",
        image:
          "https://images.unsplash.com/photo-1558961363-fa8fdf82db35?auto=format&fit=crop&w=400&q=80",
        quantity: 2,
        price: 14.0,
      },
    ],
    subtotal: 28.0,
    deliveryFee: 7.5,
    total: 35.5,
    status: "Completed",
    time: "9:00 AM",
    itemsSummary: "2× Espresso & Rye Shortbread Box",
  },
];

export const RECENT_ORDERS: RecentOrderRecord[] = ALL_ORDERS.slice(0, 5);
