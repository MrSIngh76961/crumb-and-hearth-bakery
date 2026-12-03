"use client";

import React, { use } from "react";
import { useBakeryStore } from "@/context/BakeryStoreContext";
import { StaffLayout } from "@/components/staff/StaffLayout";
import { StaffOrderDetails } from "@/components/staff/StaffOrderDetails";
import { EmptyState } from "@/components/common/EmptyState";

export default function StaffOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { orders, updateOrderStatus } = useBakeryStore();
  const order = orders.find((o) => o.id === id);

  return (
    <StaffLayout>
      {!order ? (
        <EmptyState
          title="Order ticket not found"
          description="This order may have been archived or removed."
          actionLabel="Back to Kitchen Queue"
          actionHref="/staff/kitchen"
        />
      ) : (
        <StaffOrderDetails order={order} onUpdateStatus={updateOrderStatus} />
      )}
    </StaffLayout>
  );
}
