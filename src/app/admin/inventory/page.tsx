import React from "react";
import type { Metadata } from "next";
import { InventoryManager } from "@/components/admin/inventory/InventoryManager";

export const metadata: Metadata = {
  title: "Inventory | Admin",
};

export default function AdminInventoryPage() {
  return <InventoryManager />;
}
