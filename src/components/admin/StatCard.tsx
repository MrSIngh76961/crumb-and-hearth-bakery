"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  CircleDollarSign,
  Package,
  ShoppingCart,
  Users,
} from "lucide-react";
import { DashboardKPI } from "@/data/admin/dashboard";
import { cn } from "@/lib/format";

const TONE_STYLES: Record<
  DashboardKPI["tone"],
  {
    card: string;
    iconBg: string;
    iconColor: string;
    stroke: string;
    href: string;
  }
> = {
  peach: {
    card: "bg-[#FDF5EC] border-[#EFE0CF]",
    iconBg: "bg-[#FBE6D1]",
    iconColor: "text-[#C7855A]",
    stroke: "#C7855A",
    href: "/admin/orders",
  },
  sage: {
    card: "bg-[#EFF6EE] border-[#DCEAD9]",
    iconBg: "bg-[#DDF0D9]",
    iconColor: "text-[#2E7D4F]",
    stroke: "#2E7D4F",
    href: "/admin/reports",
  },
  amber: {
    card: "bg-[#FEF6EB] border-[#F1DFC7]",
    iconBg: "bg-[#FCE6C8]",
    iconColor: "text-[#B9722D]",
    stroke: "#D6A16D",
    href: "/admin/customers",
  },
  lavender: {
    card: "bg-[#F4EFF9] border-[#E4DAF0]",
    iconBg: "bg-[#E7DDF5]",
    iconColor: "text-[#6D4CA5]",
    stroke: "#6D4CA5",
    href: "/admin/products",
  },
};

function KpiIcon({ id, className }: { id: string; className?: string }) {
  if (id === "kpi-orders") return <ShoppingCart className={className} />;
  if (id === "kpi-sales") return <CircleDollarSign className={className} />;
  if (id === "kpi-customers") return <Users className={className} />;
  return <Package className={className} />;
}

export function StatCard({
  kpi,
  index,
}: {
  kpi: DashboardKPI;
  index: number;
}) {
  const style = TONE_STYLES[kpi.tone];

  // Build SVG sparkline path
  const min = Math.min(...kpi.sparkline);
  const max = Math.max(...kpi.sparkline);
  const range = max - min || 1;
  const points = kpi.sparkline
    .map((val, idx) => {
      const x = (idx / (kpi.sparkline.length - 1)) * 64;
      const y = 22 - ((val - min) / range) * 18;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: index * 0.06 }}
    >
      <Link
        href={style.href}
        className={cn(
          "group flex flex-col justify-between rounded-2xl border p-5 shadow-[0_6px_22px_rgba(53,32,24,0.04)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#C7855A] hover:shadow-[0_12px_28px_rgba(53,32,24,0.08)]",
          style.card
        )}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span
              className={cn(
                "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
                style.iconBg,
                style.iconColor
              )}
            >
              <KpiIcon id={kpi.id} className="h-5 w-5" />
            </span>
            <div>
              <p className="text-xs font-medium text-[#85776E]">{kpi.label}</p>
              <p className="mt-0.5 font-serif text-2xl font-semibold tracking-tight text-[#35251F] sm:text-[1.7rem]">
                {kpi.value}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-4 flex items-end justify-between gap-2">
          <span className="text-xs font-medium text-[#2E7D4F]">
            {kpi.trend}
          </span>
          <svg
            aria-hidden="true"
            viewBox="0 0 64 24"
            className="h-6 w-16 shrink-0 overflow-visible"
          >
            <polyline
              fill="none"
              stroke={style.stroke}
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={points}
            />
          </svg>
        </div>
      </Link>
    </motion.div>
  );
}
