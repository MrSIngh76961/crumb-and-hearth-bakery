"use client";

import React from "react";
import Link from "next/link";
import {
  ClipboardList,
  ImageIcon,
  PackagePlus,
  Tag,
} from "lucide-react";

const QUICK_ACTIONS = [
  {
    label: "Add Product",
    href: "/admin/products",
    icon: PackagePlus,
  },
  {
    label: "Create Offer",
    href: "/admin/promotions",
    icon: Tag,
  },
  {
    label: "Manage Orders",
    href: "/admin/orders",
    icon: ClipboardList,
  },
  {
    label: "Update Banner",
    href: "/admin/content",
    icon: ImageIcon,
  },
];

export function QuickActions() {
  return (
    <section className="rounded-2xl border border-[#E5D8C8] bg-[#FFFCF7] p-5 shadow-[0_6px_24px_rgba(53,32,24,0.04)]">
      <h2 className="font-serif text-lg text-[#35251F]">Quick Actions</h2>
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-2">
        {QUICK_ACTIONS.map(({ label, href, icon: Icon }) => (
          <Link
            key={label}
            href={href}
            className="group flex flex-col items-center justify-center gap-2 rounded-xl border border-[#E5D8C8] bg-[#F8F3EA] px-3 py-4 text-center transition-all duration-200 hover:-translate-y-0.5 hover:border-[#C7855A] hover:bg-[#4A3027]"
          >
            <Icon className="h-5 w-5 text-[#C7855A] transition-colors group-hover:text-[#D6A16D]" />
            <span className="text-xs font-medium text-[#35251F] transition-colors group-hover:text-[#F8F3EA]">
              {label}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
