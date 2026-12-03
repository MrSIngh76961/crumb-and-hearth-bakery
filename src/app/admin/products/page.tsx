import React from "react";
import type { Metadata } from "next";
import { ProductsManager } from "@/components/admin/products/ProductsManager";

export const metadata: Metadata = {
  title: "Products Management | Admin",
};

export default function AdminProductsPage() {
  return <ProductsManager />;
}
