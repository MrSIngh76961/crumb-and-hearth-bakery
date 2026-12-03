import React from "react";
import type { Metadata } from "next";
import { OrdersManager } from "@/components/admin/orders/OrdersManager";

export const metadata: Metadata = {
  title: "Orders Management | Admin",
  description:
    "Manage Crumb & Hearth pickup and local delivery orders, inspect order details, and update kitchen statuses.",
};

export default function AdminOrdersPage() {
  return <OrdersManager />;
}
