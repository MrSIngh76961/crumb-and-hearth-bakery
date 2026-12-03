"use client";

import React from "react";
import { StaffLayout } from "@/components/staff/StaffLayout";
import { KitchenQueue } from "@/components/staff/KitchenQueue";

export default function StaffKitchenPage() {
  return (
    <StaffLayout>
      <div className="mx-auto max-w-[1500px] space-y-5">
        <div>
          <h1 className="font-serif text-3xl text-[#231B18]">Kitchen Queue</h1>
          <p className="mt-1 text-xs text-[#6E6259]">
            Move orders from New → Accepted → Preparing → Ready. Status updates
            synchronize with Counter Pickup, Customer Tracking, and Admin.
          </p>
        </div>

        <KitchenQueue />
      </div>
    </StaffLayout>
  );
}
