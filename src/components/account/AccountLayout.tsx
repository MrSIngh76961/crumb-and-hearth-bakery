"use client";

import React from "react";
import Link from "next/link";
import { AccountSidebar } from "./AccountSidebar";

export function AccountLayout({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-[#f8f3ea] text-[#29221f]">
      <section className="border-b border-[#dfd2c1] bg-[#efe5d8]/60 py-10 sm:py-12">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 px-5 sm:flex-row sm:items-end sm:px-8">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#c7855a]">
              Customer Account
            </p>
            <h1 className="mt-1.5 font-serif text-3xl text-[#29221f] sm:text-4xl">
              {title}
            </h1>
            {subtitle && (
              <p className="mt-1.5 text-sm text-[#6b5850]">{subtitle}</p>
            )}
          </div>
          <Link
            href="/order"
            className="inline-flex items-center justify-center self-start rounded-full bg-[#4a3027] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#f8f3ea] transition-colors hover:bg-[#c7855a] sm:self-auto"
          >
            New Bakery Order
          </Link>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-10 sm:px-8 lg:py-12">
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          <div className="lg:col-span-3">
            <AccountSidebar />
          </div>
          <div className="lg:col-span-9">{children}</div>
        </div>
      </section>
    </div>
  );
}
