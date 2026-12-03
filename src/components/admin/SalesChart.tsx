"use client";

import React, { useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  SALES_DATA_30D,
  SALES_DATA_7D,
  SALES_DATA_90D,
  SalesPoint,
} from "@/data/admin/dashboard";
import { formatPrice } from "@/lib/format";

type RangeOption = "7d" | "30d" | "90d";

const RANGE_DATA: Record<RangeOption, SalesPoint[]> = {
  "7d": SALES_DATA_7D,
  "30d": SALES_DATA_30D,
  "90d": SALES_DATA_90D,
};

export function SalesChart() {
  const [range, setRange] = useState<RangeOption>("7d");
  const data = RANGE_DATA[range];

  return (
    <section className="rounded-2xl border border-[#E5D8C8] bg-[#FFFCF7] p-5 shadow-[0_6px_24px_rgba(53,32,24,0.04)] sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-xl text-[#35251F]">Sales Overview</h2>
          <p className="mt-0.5 text-xs text-[#85776E]">
            Daily revenue performance across pickup &amp; delivery
          </p>
        </div>

        <label htmlFor="sales-range" className="sr-only">
          Select sales range
        </label>
        <select
          id="sales-range"
          value={range}
          onChange={(e) => setRange(e.target.value as RangeOption)}
          className="rounded-xl border border-[#E5D8C8] bg-[#F8F3EA] px-3.5 py-2 text-xs font-medium text-[#35251F] focus:border-[#C7855A] focus:outline-none"
        >
          <option value="7d">Last 7 Days</option>
          <option value="30d">Last 30 Days</option>
          <option value="90d">Last 90 Days</option>
        </select>
      </div>

      <div className="mt-6 h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={data}
            margin={{ top: 10, right: 12, left: -12, bottom: 0 }}
          >
            <defs>
              <linearGradient id="crumbSalesGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#C7855A" stopOpacity={0.35} />
                <stop offset="95%" stopColor="#C7855A" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="#EFE5D8"
            />
            <XAxis
              dataKey="label"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#85776E", fontSize: 11 }}
              dy={8}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#85776E", fontSize: 11 }}
              tickFormatter={(val: number) =>
                val >= 1000 ? `$${(val / 1000).toFixed(1)}k` : `$${val}`
              }
            />
            <Tooltip
              content={({ active, payload, label }) => {
                if (!active || !payload?.length) return null;
                const point = payload[0].payload as SalesPoint;
                return (
                  <div className="rounded-xl border border-[#E5D8C8] bg-[#352018] px-3.5 py-2.5 text-xs text-[#F8F3EA] shadow-lg">
                    <p className="font-semibold text-[#D6A16D]">{label}</p>
                    <p className="mt-1">
                      Revenue:{" "}
                      <span className="font-semibold">
                        {formatPrice(point.revenue)}
                      </span>
                    </p>
                    <p className="text-[#F8F3EA]/80">Orders: {point.orders}</p>
                  </div>
                );
              }}
            />
            <Area
              type="monotone"
              dataKey="revenue"
              stroke="#C7855A"
              strokeWidth={2.5}
              fill="url(#crumbSalesGradient)"
              activeDot={{
                r: 5,
                fill: "#4A3027",
                stroke: "#F8F3EA",
                strokeWidth: 2,
              }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
