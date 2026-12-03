import React from "react";
import Link from "next/link";
import { cn } from "@/lib/format";

interface StaffStatCardProps {
  label: string;
  value: number;
  icon: React.ReactNode;
  accent?: string;
  href?: string;
}

export function StaffStatCard({
  label,
  value,
  icon,
  accent = "border-[#DCD4C8] bg-white",
  href,
}: StaffStatCardProps) {
  const content = (
    <div
      className={cn(
        "flex items-center justify-between rounded-xl border p-4 shadow-xs transition-all hover:border-[#C7855A]",
        accent
      )}
    >
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-[#6E6259]">
          {label}
        </p>
        <p className="mt-1 text-3xl font-bold text-[#231B18]">{value}</p>
      </div>
      <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F4F1EA] text-[#4A3027]">
        {icon}
      </span>
    </div>
  );

  if (href) {
    return <Link href={href}>{content}</Link>;
  }
  return content;
}
