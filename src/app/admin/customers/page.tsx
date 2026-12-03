import React from "react";
import type { Metadata } from "next";
import { CustomersManager } from "@/components/admin/customers/CustomersManager";

export const metadata: Metadata = {
  title: "Customers | Admin",
};

export default function AdminCustomersPage() {
  return <CustomersManager />;
}
