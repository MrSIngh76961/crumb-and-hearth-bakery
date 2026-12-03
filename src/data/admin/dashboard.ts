export interface DashboardKPI {
  id: string;
  label: string;
  value: string;
  trend: string;
  trendPositive: boolean;
  subtitle: string;
  tone: "peach" | "sage" | "amber" | "lavender";
  sparkline: number[];
}

export interface SalesPoint {
  label: string;
  revenue: number;
  orders: number;
}

export interface AdminNotification {
  id: string;
  title: string;
  detail: string;
  time: string;
  unread: boolean;
  href: string;
}

export const DASHBOARD_KPIS: DashboardKPI[] = [
  {
    id: "kpi-orders",
    label: "Total Orders",
    value: "48",
    trend: "+12% vs yesterday",
    trendPositive: true,
    subtitle: "Across pickup & delivery",
    tone: "peach",
    sparkline: [28, 32, 30, 38, 41, 44, 48],
  },
  {
    id: "kpi-sales",
    label: "Total Sales",
    value: "$842.50",
    trend: "+18% vs yesterday",
    trendPositive: true,
    subtitle: "Gross daily revenue",
    tone: "sage",
    sparkline: [460, 520, 490, 610, 695, 760, 842.5],
  },
  {
    id: "kpi-customers",
    label: "New Customers",
    value: "14",
    trend: "+27% vs yesterday",
    trendPositive: true,
    subtitle: "First-time bakehouse guests",
    tone: "amber",
    sparkline: [6, 8, 7, 10, 11, 12, 14],
  },
  {
    id: "kpi-products",
    label: "Products",
    value: "36",
    trend: "Active in catalog",
    trendPositive: true,
    subtitle: "6 artisan categories",
    tone: "lavender",
    sparkline: [32, 32, 34, 34, 35, 36, 36],
  },
];

export const SALES_DATA_7D: SalesPoint[] = [
  { label: "Nov 20", revenue: 340, orders: 19 },
  { label: "Nov 21", revenue: 510, orders: 28 },
  { label: "Nov 22", revenue: 390, orders: 22 },
  { label: "Nov 23", revenue: 640, orders: 35 },
  { label: "Nov 24", revenue: 545, orders: 31 },
  { label: "Nov 25", revenue: 865, orders: 44 },
  { label: "Nov 26", revenue: 842.5, orders: 48 },
];

export const SALES_DATA_30D: SalesPoint[] = [
  { label: "Wk 1", revenue: 3120, orders: 165 },
  { label: "Wk 2", revenue: 3580, orders: 192 },
  { label: "Wk 3", revenue: 3410, orders: 184 },
  { label: "Wk 4", revenue: 4132.5, orders: 227 },
];

export const SALES_DATA_90D: SalesPoint[] = [
  { label: "Sep", revenue: 11840, orders: 620 },
  { label: "Oct", revenue: 13490, orders: 715 },
  { label: "Nov", revenue: 14242.5, orders: 768 },
];

export const INITIAL_NOTIFICATIONS: AdminNotification[] = [
  {
    id: "notif-1",
    title: "New Pickup Order #CH-1048",
    detail: "Claire Beaumont · $23.50 (Ready)",
    time: "4m ago",
    unread: true,
    href: "/admin/orders",
  },
  {
    id: "notif-2",
    title: "Low Stock Alert",
    detail: "Nordic Seeded Dark Rye — only 4 left",
    time: "18m ago",
    unread: true,
    href: "/admin/inventory",
  },
  {
    id: "notif-3",
    title: "New Delivery Order #CH-1047",
    detail: "James Miller · $41.00 (Preparing)",
    time: "32m ago",
    unread: false,
    href: "/admin/orders",
  },
];
