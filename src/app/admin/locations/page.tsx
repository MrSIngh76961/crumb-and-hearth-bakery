import React from "react";
import type { Metadata } from "next";
import { LocationsManager } from "@/components/admin/locations/LocationsManager";

export const metadata: Metadata = {
  title: "Locations | Admin",
};

export default function AdminLocationsPage() {
  return <LocationsManager />;
}
