"use client";

import React from "react";
import Link from "next/link";
import {
  AlertCircle,
  ChefHat,
  CheckCircle2,
  Clock,
  Flame,
  ShoppingBag,
  Truck,
} from "lucide-react";
import { useBakeryStore } from "@/context/BakeryStoreContext";
import { StaffLayout } from "@/components/staff/StaffLayout";
import { StaffStatCard } from "@/components/staff/StaffStatCard";
import { OrderStatusBadge } from "@/components/staff/OrderStatusBadge";

export default function StaffDashboardPage() {
  const { orders } = useBakeryStore();

  const newCount = orders.filter((o) => o.status === "New").length;
  const pendingPrep = orders.filter((o) => o.status === "Accepted").length;
  const preparing = orders.filter((o) => o.status === "Preparing").length;
  const readyPickup = orders.filter((o) => o.status === "Ready").length;
  const outDelivery = orders.filter(
    (o) => o.status === "Out for Delivery"
  ).length;
  const completedToday = orders.filter(
    (o) => o.status === "Completed" && o.dateGroup === "Today"
  ).length;

  const urgentOrders = orders.filter(
    (o) =>
      o.priority === "Urgent" &&
      o.status !== "Completed" &&
      o.status !== "Cancelled"
  );

  const pickupSchedule = orders.filter(
    (o) =>
      o.orderType === "Pickup" &&
      o.status !== "Completed" &&
      o.status !== "Cancelled"
  );

  const deliverySchedule = orders.filter(
    (o) =>
      o.orderType === "Delivery" &&
      o.status !== "Completed" &&
      o.status !== "Cancelled"
  );

  return (
    <StaffLayout>
      <div className="mx-auto max-w-[1400px] space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-serif text-3xl text-[#231B18]">
              Kitchen &amp; Operations Overview
            </h1>
            <p className="mt-1 text-xs text-[#6E6259]">
              Live queue status synchronized across Kitchen, Counter, and
              Delivery.
            </p>
          </div>
          <Link
            href="/staff/kitchen"
            className="inline-flex items-center gap-2 rounded-xl bg-[#231B18] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#4A3027]"
          >
            <ChefHat className="h-4 w-4 text-[#D6A16D]" />
            Open Kitchen Queue
          </Link>
        </div>

        {/* 6 Operational KPI Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          <StaffStatCard
            label="New Orders"
            value={newCount}
            icon={<AlertCircle className="h-5 w-5" />}
            href="/staff/kitchen"
          />
          <StaffStatCard
            label="Pending Prep"
            value={pendingPrep}
            icon={<Clock className="h-5 w-5" />}
            href="/staff/kitchen"
          />
          <StaffStatCard
            label="Preparing"
            value={preparing}
            icon={<Flame className="h-5 w-5" />}
            href="/staff/kitchen"
          />
          <StaffStatCard
            label="Ready Pickup"
            value={readyPickup}
            icon={<ShoppingBag className="h-5 w-5" />}
            href="/staff/pickup"
          />
          <StaffStatCard
            label="Out Delivery"
            value={outDelivery}
            icon={<Truck className="h-5 w-5" />}
            href="/staff/delivery"
          />
          <StaffStatCard
            label="Completed Today"
            value={completedToday}
            icon={<CheckCircle2 className="h-5 w-5" />}
            href="/staff/history"
          />
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Urgent & Recent Incoming */}
          <div className="space-y-6 lg:col-span-7">
            <section className="rounded-2xl border border-[#DCD4C8] bg-white p-5">
              <h2 className="font-serif text-xl text-[#231B18]">
                Urgent Orders
              </h2>
              <div className="mt-4 space-y-3">
                {urgentOrders.length === 0 ? (
                  <p className="text-xs text-[#6E6259]">
                    No urgent orders pending right now.
                  </p>
                ) : (
                  urgentOrders.map((ord) => (
                    <Link
                      key={ord.id}
                      href={`/staff/orders/${ord.id}`}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-300 bg-amber-50/70 p-3.5 hover:border-[#C7855A]"
                    >
                      <div>
                        <p className="text-sm font-bold text-[#231B18]">
                          #{ord.orderNumber} · {ord.customerName}
                        </p>
                        <p className="text-xs text-[#6E6259]">
                          Due {ord.requiredTime} ·{" "}
                          {ord.items.map((i) => `${i.quantity}× ${i.name}`).join(", ")}
                        </p>
                      </div>
                      <OrderStatusBadge status={ord.status} />
                    </Link>
                  ))
                )}
              </div>
            </section>

            <section className="rounded-2xl border border-[#DCD4C8] bg-white p-5">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-xl text-[#231B18]">
                  Recent Incoming Orders
                </h2>
                <Link
                  href="/staff/orders"
                  className="text-xs font-bold text-[#C7855A] hover:text-[#231B18]"
                >
                  All Orders →
                </Link>
              </div>
              <div className="mt-4 divide-y divide-[#EFE5D8]">
                {orders.slice(0, 5).map((ord) => (
                  <Link
                    key={ord.id}
                    href={`/staff/orders/${ord.id}`}
                    className="flex items-center justify-between py-3 text-xs hover:bg-[#FAF8F4]"
                  >
                    <div>
                      <span className="font-bold text-[#231B18]">
                        #{ord.orderNumber}
                      </span>{" "}
                      · {ord.customerName} ({ord.orderType})
                    </div>
                    <OrderStatusBadge status={ord.status} />
                  </Link>
                ))}
              </div>
            </section>
          </div>

          {/* Pickup & Delivery Schedules */}
          <div className="space-y-6 lg:col-span-5">
            <section className="rounded-2xl border border-[#DCD4C8] bg-white p-5">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-xl text-[#231B18]">
                  Pickup Schedule
                </h2>
                <Link
                  href="/staff/pickup"
                  className="text-xs font-bold text-[#C7855A]"
                >
                  Manage →
                </Link>
              </div>
              <ul className="mt-4 space-y-2.5 text-xs">
                {pickupSchedule.map((o) => (
                  <li
                    key={o.id}
                    className="flex items-center justify-between rounded-xl bg-[#F4F1EA] p-3"
                  >
                    <div>
                      <p className="font-bold text-[#231B18]">
                        #{o.orderNumber} · {o.customerName}
                      </p>
                      <p className="text-[#6E6259]">{o.requiredTime}</p>
                    </div>
                    <OrderStatusBadge status={o.status} />
                  </li>
                ))}
              </ul>
            </section>

            <section className="rounded-2xl border border-[#DCD4C8] bg-white p-5">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-xl text-[#231B18]">
                  Delivery Schedule
                </h2>
                <Link
                  href="/staff/delivery"
                  className="text-xs font-bold text-[#C7855A]"
                >
                  Dispatch →
                </Link>
              </div>
              <ul className="mt-4 space-y-2.5 text-xs">
                {deliverySchedule.map((o) => (
                  <li
                    key={o.id}
                    className="flex items-center justify-between rounded-xl bg-[#F4F1EA] p-3"
                  >
                    <div>
                      <p className="font-bold text-[#231B18]">
                        #{o.orderNumber} · {o.customerName}
                      </p>
                      <p className="text-[#6E6259]">
                        {o.requiredTime} · Driver: {o.assignedDriver ?? "Unassigned"}
                      </p>
                    </div>
                    <OrderStatusBadge status={o.status} />
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      </div>
    </StaffLayout>
  );
}
