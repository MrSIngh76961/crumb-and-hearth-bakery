"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  CircleDollarSign,
  Clock,
  MapPin,
  ShoppingBag,
} from "lucide-react";
import { useBakeryStore } from "@/context/BakeryStoreContext";
import { LOCATIONS } from "@/data/locations";
import { formatPrice } from "@/lib/format";
import { AccountLayout } from "@/components/account/AccountLayout";
import { OrderCard } from "@/components/account/OrderCard";
import { OrderTimeline } from "@/components/account/OrderTimeline";

export default function AccountDashboardPage() {
  const { customer, orders, preferences } = useBakeryStore();

  const myOrders = useMemo(
    () =>
      orders.filter(
        (o) =>
          o.customerId === customer.id ||
          o.customerEmail.toLowerCase() === customer.email.toLowerCase()
      ),
    [orders, customer]
  );

  const activeOrders = myOrders.filter(
    (o) => o.status !== "Completed" && o.status !== "Cancelled"
  );
  const completedOrders = myOrders.filter((o) => o.status === "Completed");
  const totalSpent = myOrders
    .filter((o) => o.status !== "Cancelled")
    .reduce((sum, o) => sum + o.total, 0);

  const preferredBakery =
    LOCATIONS.find((l) => l.id === preferences.preferredBakeryId) ??
    LOCATIONS[0];

  return (
    <AccountLayout
      title={`Welcome back, ${customer.firstName}`}
      subtitle="Track your active hearth orders, reorder favorites, and manage your bakehouse preferences."
    >
      <div className="space-y-6">
        {/* KPI Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-2xl border border-[#dfd2c1] bg-[#fcf9f3] p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs text-[#6b5850]">Total Orders</span>
              <ShoppingBag className="h-4 w-4 text-[#c7855a]" />
            </div>
            <p className="mt-2 font-serif text-3xl font-semibold text-[#29221f]">
              {myOrders.length}
            </p>
          </div>
          <div className="rounded-2xl border border-[#dfd2c1] bg-[#fcf9f3] p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs text-[#6b5850]">Active Orders</span>
              <Clock className="h-4 w-4 text-[#c7855a]" />
            </div>
            <p className="mt-2 font-serif text-3xl font-semibold text-[#29221f]">
              {activeOrders.length}
            </p>
          </div>
          <div className="rounded-2xl border border-[#dfd2c1] bg-[#fcf9f3] p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs text-[#6b5850]">Completed</span>
              <CheckCircle2 className="h-4 w-4 text-[#2E7D4F]" />
            </div>
            <p className="mt-2 font-serif text-3xl font-semibold text-[#29221f]">
              {completedOrders.length}
            </p>
          </div>
          <div className="rounded-2xl border border-[#dfd2c1] bg-[#fcf9f3] p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs text-[#6b5850]">Total Spending</span>
              <CircleDollarSign className="h-4 w-4 text-[#c7855a]" />
            </div>
            <p className="mt-2 font-serif text-3xl font-semibold text-[#4a3027]">
              {formatPrice(totalSpent)}
            </p>
          </div>
        </div>

        {/* Active Order Live Tracking */}
        {activeOrders[0] && (
          <div className="rounded-2xl border border-[#c7855a]/50 bg-[#fcf9f3] p-6">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#c7855a]">
                  Active Order Tracking
                </p>
                <h2 className="mt-1 font-serif text-xl text-[#29221f]">
                  Order #{activeOrders[0].orderNumber} ·{" "}
                  {activeOrders[0].status}
                </h2>
              </div>
              <Link
                href={`/account/orders/${activeOrders[0].id}`}
                className="text-xs font-semibold text-[#4a3027] underline underline-offset-4 hover:text-[#c7855a]"
              >
                Full Details →
              </Link>
            </div>
            <OrderTimeline
              status={activeOrders[0].status}
              orderType={activeOrders[0].orderType}
            />
          </div>
        )}

        {/* Preferred Bakery */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#dfd2c1] bg-[#efe5d8]/55 p-5">
          <div className="flex items-center gap-3">
            <MapPin className="h-5 w-5 text-[#c7855a]" />
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#c7855a]">
                Preferred Bakery
              </p>
              <p className="font-serif text-lg text-[#29221f]">
                {preferredBakery.name} · {preferredBakery.address}
              </p>
            </div>
          </div>
          <Link
            href="/account/preferences"
            className="rounded-full border border-[#4a3027] px-4 py-1.5 text-xs font-semibold text-[#4a3027] hover:bg-[#4a3027] hover:text-[#f8f3ea]"
          >
            Change Bakery
          </Link>
        </div>

        {/* Recent Orders & Reorder */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl text-[#29221f]">
              Recent Orders
            </h2>
            <Link
              href="/account/orders"
              className="text-xs font-semibold text-[#c7855a] hover:text-[#4a3027]"
            >
              View All Orders →
            </Link>
          </div>

          {myOrders.slice(0, 3).map((order) => (
            <OrderCard key={order.id} order={order} />
          ))}
        </div>
      </div>
    </AccountLayout>
  );
}
