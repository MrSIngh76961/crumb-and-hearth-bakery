import React from "react";
import type { Metadata } from "next";
import { SettingsManager } from "@/components/admin/settings/SettingsManager";

export const metadata: Metadata = {
  title: "Settings | Admin",
};

export default function AdminSettingsPage() {
  return <SettingsManager />;
}
