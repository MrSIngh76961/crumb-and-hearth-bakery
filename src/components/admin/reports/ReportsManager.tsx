"use client";

import React, { useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  BarChart3,
  CircleDollarSign,
  Download,
  ShoppingBag,
  TrendingUp,
} from "lucide-react";
import {
  REPORT_CATEGORY_REVENUE,
  REPORT_FULFILLMENT_SPLIT,
} from "@/data/admin/modules";
import { PRODUCTS } from "@/data/products";
import { formatPrice } from "@/lib/format";
import { useToast } from "@/context/ToastContext";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { AdminKpiCard } from "@/components/admin/ui/AdminKpiCard";
import { SalesChart } from "@/components/admin/SalesChart";

export function ReportsManager() {
  const { showToast } = useToast();
  const [dateRange, setDateRange] = useState("Last 30 Days");

  const bestsellers = PRODUCTS.filter((p) => p.bestSeller).slice(0, 5);

  const handleExportCsv = () => {
    const header = "Category,Revenue,Orders\n";
    const rows = REPORT_CATEGORY_REVENUE.map(
      (r) => `"${r.category}",${r.revenue},${r.orders}`
    ).join("\n");
    const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `crumb-and-hearth-report-${Date.now()}.csv`;
    link.click();
    URL.revokeObjectURL(url);

    showToast({
      title: "CSV report exported",
      description: `Downloaded ${dateRange} revenue summary.`,
      variant: "success",
    });
  };

  return (
    <AdminLayout>
      <div className="mx-auto max-w-[1400px] space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="font-serif text-3xl text-[#35251F] sm:text-4xl">
              Sales &amp; Revenue Reports
            </h1>
            <p className="mt-1 text-sm text-[#85776E]">
              Analyze revenue trends, category performance, bestsellers, and
              pickup vs. delivery splits.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select
              aria-label="Select report range"
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="rounded-xl border border-[#E5D8C8] bg-[#FFFCF7] px-3.5 py-2.5 text-xs font-semibold text-[#35251F]"
            >
              <option value="Last 7 Days">Last 7 Days</option>
              <option value="Last 30 Days">Last 30 Days</option>
              <option value="Last 90 Days">Last 90 Days</option>
            </select>

            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-2 rounded-full bg-[#4A3027] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#F8F3EA] hover:bg-[#C7855A] cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </button>
          </div>
        </div>

        {/* KPIs */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <AdminKpiCard
            label="Period Revenue"
            value="$15,420.00"
            subtitle="+18.4% vs prior period"
            icon={<CircleDollarSign className="h-4 w-4 text-[#2E7D4F]" />}
            tone="sage"
          />
          <AdminKpiCard
            label="Total Orders"
            value="1,086"
            subtitle="Across both bakehouses"
            icon={<ShoppingBag className="h-4 w-4 text-[#C7855A]" />}
            tone="peach"
          />
          <AdminKpiCard
            label="Avg. Order Value"
            value="$14.20"
            subtitle="+4.2% basket size"
            icon={<TrendingUp className="h-4 w-4 text-[#B9722D]" />}
            tone="amber"
          />
          <AdminKpiCard
            label="Pickup Share"
            value="64%"
            subtitle="36% local courier delivery"
            icon={<BarChart3 className="h-4 w-4 text-[#6D4CA5]" />}
            tone="lavender"
          />
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <div className="xl:col-span-7">
            <SalesChart />
          </div>

          <section className="rounded-2xl border border-[#E5D8C8] bg-[#FFFCF7] p-6 shadow-xs xl:col-span-5">
            <h2 className="font-serif text-xl text-[#35251F]">
              Category Revenue
            </h2>
            <p className="mt-0.5 text-xs text-[#85776E]">
              Revenue breakdown by bakery collection
            </p>
            <div className="mt-6 h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={REPORT_CATEGORY_REVENUE}
                  margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#EFE5D8"
                  />
                  <XAxis
                    dataKey="category"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#85776E", fontSize: 10 }}
                    tickFormatter={(v: string) => v.split(" ")[0]}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#85776E", fontSize: 10 }}
                  />
                  <Tooltip
                    formatter={(val) => [formatPrice(Number(val)), "Revenue"]}
                    contentStyle={{
                      backgroundColor: "#352018",
                      borderColor: "#E5D8C8",
                      borderRadius: "12px",
                      color: "#F8F3EA",
                      fontSize: "12px",
                    }}
                  />
                  <Bar dataKey="revenue" fill="#4A3027" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>
        </div>

        {/* Best-Selling Products & Fulfillment Split */}
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <div className="rounded-2xl border border-[#E5D8C8] bg-[#FFFCF7] p-6 xl:col-span-7">
            <h2 className="font-serif text-xl text-[#35251F]">
              Best-Selling Products
            </h2>
            <div className="mt-4 divide-y divide-[#EFE5D8]">
              {bestsellers.map((p, idx) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between py-3 text-xs"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#F8F3EA] font-serif font-semibold text-[#C7855A]">
                      {idx + 1}
                    </span>
                    <div>
                      <p className="font-semibold text-[#35251F]">{p.name}</p>
                      <p className="text-[11px] text-[#85776E]">{p.category}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-serif text-sm font-semibold text-[#4A3027]">
                      {formatPrice(p.price)}
                    </p>
                    <p className="text-[11px] text-[#2E7D4F]">
                      {180 - idx * 24} sold
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-[#E5D8C8] bg-[#FFFCF7] p-6 xl:col-span-5">
            <h2 className="font-serif text-xl text-[#35251F]">
              Pickup vs. Delivery
            </h2>
            <p className="mt-1 text-xs text-[#85776E]">
              Fulfillment share across {dateRange}
            </p>
            <div className="mt-6 space-y-5">
              {REPORT_FULFILLMENT_SPLIT.map((item) => (
                <div key={item.name}>
                  <div className="flex justify-between text-xs font-semibold text-[#35251F]">
                    <span>{item.name}</span>
                    <span>
                      {item.value}% · {formatPrice(item.revenue)}
                    </span>
                  </div>
                  <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-[#EFE5D8]">
                    <div
                      className="h-full rounded-full bg-[#C7855A]"
                      style={{ width: `${item.value}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
