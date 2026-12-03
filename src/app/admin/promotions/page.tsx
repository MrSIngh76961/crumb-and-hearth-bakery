import React from "react";
import type { Metadata } from "next";
import { PromotionsManager } from "@/components/admin/promotions/PromotionsManager";

export const metadata: Metadata = {
  title: "Promotions | Admin",
};

export default function AdminPromotionsPage() {
  return <PromotionsManager />;
}
