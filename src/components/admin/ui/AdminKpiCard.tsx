import React from "react";
import { cn } from "@/lib/format";

interface AdminKpiCardProps {
  label: string;
  value: string | number;
  subtitle?: string;
  icon: React.ReactNode;
  tone?: "peach" | "sage" | "amber" | "lavender";
}

const TONE_MAP = {
  peach: "border-[#EFE0CF] bg-[#FDF5EC]",
  sage: "border-[#DCEAD9] bg-[#EFF6EE]",
  amber: "border-[#F1DFC7] bg-[#FEF6EB]",
  lavender: "border-[#E4DAF0] bg-[#F4EFF9]",
};

export function AdminKpiCard({
  label,
  value,
  subtitle,
  icon,
  tone = "peach",
}: AdminKpiCardProps) {
  return (
    <div className={cn("rounded-2xl border p-5 shadow-xs", TONE_MAP[tone])}>
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-[#85776E]">{label}</span>
        {icon}
      </div>
      <p className="mt-2 font-serif text-3xl font-semibold text-[#35251F]">
        {value}
      </p>
      {subtitle && (
        <p className="mt-1 text-xs text-[#85776E]">{subtitle}</p>
      )}
    </div>
  );
}
