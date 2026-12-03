import React from "react";
import type { Metadata } from "next";
import { CategoriesManager } from "@/components/admin/categories/CategoriesManager";

export const metadata: Metadata = {
  title: "Categories | Admin",
};

export default function AdminCategoriesPage() {
  return <CategoriesManager />;
}
