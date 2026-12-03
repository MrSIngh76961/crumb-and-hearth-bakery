"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { LOW_STOCK_ITEMS } from "@/data/admin/products";

export function LowStockAlerts() {
  return (
    <section className="rounded-2xl border border-[#E5D8C8] bg-[#FFFCF7] p-5 shadow-[0_6px_24px_rgba(53,32,24,0.04)]">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-serif text-lg text-[#35251F]">Low Stock Alerts</h2>
        <Link
          href="/admin/inventory"
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#C7855A] hover:text-[#4A3027]"
        >
          <span>View All</span>
          <ArrowRight className="h-3 w-3" />
        </Link>
      </div>

      <div className="mt-4 space-y-3">
        {LOW_STOCK_ITEMS.map((item) => (
          <Link
            key={item.id}
            href="/admin/inventory"
            className="flex items-center gap-3 rounded-xl border border-[#EFE5D8] bg-[#F8F3EA]/80 p-2.5 transition-colors hover:border-[#C7855A] hover:bg-[#F8F3EA]"
          >
            <div className="relative h-11 w-14 shrink-0 overflow-hidden rounded-lg bg-[#EFE5D8]">
              <Image
                src={item.image}
                alt={item.name}
                fill
                sizes="56px"
                className="object-cover"
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-[#35251F]">
                {item.name}
              </p>
              <p className="mt-0.5 text-[11px] font-medium text-[#B44332]">
                Only {item.remaining} {item.unit}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
