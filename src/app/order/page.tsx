import React from "react";
import type { Metadata } from "next";
import { OrderExperience } from "@/components/checkout/OrderExperience";

export const metadata: Metadata = {
  title: "Order Online",
  description:
    "Order artisan sourdough, French pastries, and celebration cakes from Crumb & Hearth for bakery pickup or local New York delivery.",
};

export default function OrderPage() {
  return <OrderExperience />;
}
