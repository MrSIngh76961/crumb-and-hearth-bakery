"use client";

import React, { useMemo, useState } from "react";
import { Search, ShoppingBag } from "lucide-react";
import { useBakeryStore } from "@/context/BakeryStoreContext";
import { SharedOrder } from "@/types/panels";
import { StaffLayout } from "@/components/staff/StaffLayout";
import { PickupOrderCard } from "@/components/staff/PickupOrderCard";
import { ConfirmDialog } from "@/components/admin/ui/ConfirmDialog";

export default function StaffPickupPage() {
  const { orders, updateOrderStatus } = useBakeryStore();
  const [search, setSearch] = useState("");
  const [locationFilter, setLocationFilter] = useState("All");
  const [handoverTarget, setHandoverTarget] = useState<SharedOrder | null>(
    null
  );

  const readyOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (o.orderType !== "Pickup" || o.status !== "Ready") return false;
      if (
        locationFilter !== "All" &&
        !o.pickupLocation?.includes(locationFilter)
      ) {
        return false;
      }
      if (!q) return true;
      return (
        o.orderNumber.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q)
      );
    });
  }, [orders, search, locationFilter]);

  return (
    <StaffLayout>
      <div className="mx-auto max-w-[1400px] space-y-6">
        <div>
          <h1 className="font-serif text-3xl text-[#231B18]">
            Pickup Counter Management
          </h1>
          <p className="mt-1 text-xs text-[#6E6259]">
            Orders ready for guest pickup. Confirm handover to complete the
            order.
          </p>
        </div>

        <div className="flex flex-col gap-3 rounded-2xl border border-[#DCD4C8] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6E6259]" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search order # or customer..."
              className="w-full rounded-xl border border-[#DCD4C8] bg-[#F4F1EA] py-2 pl-9 pr-3 text-xs"
            />
          </div>
          <select
            aria-label="Filter by bakery location"
            value={locationFilter}
            onChange={(e) => setLocationFilter(e.target.value)}
            className="rounded-xl border border-[#DCD4C8] bg-[#F4F1EA] px-3 py-2 text-xs font-semibold"
          >
            <option value="All">All Locations</option>
            <option value="Hearth House">The Hearth House</option>
            <option value="Conservatory">The Conservatory</option>
          </select>
        </div>

        {readyOrders.length === 0 ? (
          <div className="flex flex-col items-center rounded-2xl border border-[#DCD4C8] bg-white px-6 py-16 text-center">
            <ShoppingBag className="h-8 w-8 text-[#C7855A]" />
            <p className="mt-3 font-serif text-xl text-[#231B18]">
              No orders waiting for pickup
            </p>
            <p className="mt-1 text-xs text-[#6E6259]">
              Orders marked Ready in the Kitchen Queue will appear here.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {readyOrders.map((order) => (
              <PickupOrderCard
                key={order.id}
                order={order}
                onHandOver={setHandoverTarget}
              />
            ))}
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(handoverTarget)}
        title="Confirm Pickup Handover"
        description={`Mark order #${handoverTarget?.orderNumber} for ${handoverTarget?.customerName} as handed over and completed?`}
        confirmLabel="Confirm Handover"
        destructive={false}
        onCancel={() => setHandoverTarget(null)}
        onConfirm={() => {
          if (handoverTarget) {
            updateOrderStatus(handoverTarget.id, "Completed");
            setHandoverTarget(null);
          }
        }}
      />
    </StaffLayout>
  );
}
