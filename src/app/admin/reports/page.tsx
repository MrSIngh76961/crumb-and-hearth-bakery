import React from "react";
import type { Metadata } from "next";
import { ReportsManager } from "@/components/admin/reports/ReportsManager";

export const metadata: Metadata = {
  title: "Reports | Admin",
};

export default function AdminReportsPage() {
  return <ReportsManager />;
}
