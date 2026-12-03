"use client";

import React, { useState } from "react";
import { Calendar } from "lucide-react";
import { DASHBOARD_KPIS } from "@/data/admin/dashboard";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { StatCard } from "@/components/admin/StatCard";
import { SalesChart } from "@/components/admin/SalesChart";
import { RecentOrders } from "@/components/admin/RecentOrders";
import { BestsellerBanner } from "@/components/admin/BestsellerBanner";
import { QuickActions } from "@/components/admin/QuickActions";
import { LowStockAlerts } from "@/components/admin/LowStockAlerts";

const DATE_OPTIONS = [
  "Today, Nov 26, 2026",
  "Yesterday, Nov 25, 2026",
  "This Week (Nov 20 – 26)",
];

export default function AdminDashboardPage() {
  const [selectedDate, setSelectedDate] = useState(DATE_OPTIONS[0]);

  return (
    <AdminLayout>
      <div className="mx-auto max-w-[1400px] space-y-6">
        {/* Welcome Header & Date Selector */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="font-serif text-3xl text-[#35251F] sm:text-4xl">
              Good Morning, Admin!
            </h1>
            <p className="mt-1 text-sm text-[#85776E]">
              Here&apos;s what&apos;s happening at Crumb &amp; Hearth today.
            </p>
          </div>

          <div className="relative inline-flex items-center self-start sm:self-auto">
            <Calendar className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#C7855A]" />
            <label htmlFor="dashboard-date" className="sr-only">
              Select dashboard date
            </label>
            <select
              id="dashboard-date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="rounded-xl border border-[#E5D8C8] bg-[#FFFCF7] py-2.5 pl-10 pr-8 text-xs font-semibold text-[#35251F] shadow-xs focus:border-[#C7855A] focus:outline-none"
            >
              {DATE_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* 4 KPI Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {DASHBOARD_KPIS.map((kpi, idx) => (
            <StatCard key={kpi.id} kpi={kpi} index={idx} />
          ))}
        </div>

        {/* 3-Column Grid: Bestseller Banner + Quick Actions + Low Stock Alerts */}
        <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-3">
          <BestsellerBanner />
          <QuickActions />
          <LowStockAlerts />
        </div>

        {/* Full-Width Sales Overview & Recent Orders */}
        <div className="space-y-6">
          <SalesChart />
          <RecentOrders />
        </div>
      </div>
    </AdminLayout>
  );
}
