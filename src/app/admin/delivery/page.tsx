import React from "react";
import type { Metadata } from "next";
import { DeliveryManager } from "@/components/admin/delivery/DeliveryManager";

export const metadata: Metadata = {
  title: "Delivery & Pickup | Admin",
};

export default function AdminDeliveryPage() {
  return <DeliveryManager />;
}
