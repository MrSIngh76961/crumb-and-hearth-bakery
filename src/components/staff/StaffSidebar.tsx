"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChefHat,
  ClipboardList,
  History,
  LayoutDashboard,
  ShoppingBag,
  Truck,
  User,
  Wheat,
} from "lucide-react";
import { StaffRole } from "@/types/panels";
import { cn } from "@/lib/format";

interface StaffNavLink {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  roles: StaffRole[];
}

export const STAFF_NAV_LINKS: StaffNavLink[] = [
  {
    label: "Dashboard",
    href: "/staff/dashboard",
    icon: LayoutDashboard,
    roles: [
      "Kitchen Manager",
      "Baker",
      "Counter Staff",
      "Delivery Coordinator",
    ],
  },
  {
    label: "Orders",
    href: "/staff/orders",
    icon: ClipboardList,
    roles: ["Kitchen Manager", "Counter Staff"],
  },
  {
    label: "Assigned Orders",
    href: "/staff/orders",
    icon: ClipboardList,
    roles: ["Baker"],
  },
  {
    label: "Order Details",
    href: "/staff/orders",
    icon: ClipboardList,
    roles: ["Delivery Coordinator"],
  },
  {
    label: "Kitchen Queue",
    href: "/staff/kitchen",
    icon: ChefHat,
    roles: ["Kitchen Manager", "Baker"],
  },
  {
    label: "Pickup",
    href: "/staff/pickup",
    icon: ShoppingBag,
    roles: ["Kitchen Manager", "Counter Staff"],
  },
  {
    label: "Delivery",
    href: "/staff/delivery",
    icon: Truck,
    roles: ["Kitchen Manager", "Delivery Coordinator"],
  },
  {
    label: "History",
    href: "/staff/history",
    icon: History,
    roles: [
      "Kitchen Manager",
      "Baker",
      "Counter Staff",
      "Delivery Coordinator",
    ],
  },
  {
    label: "Profile",
    href: "/staff/profile",
    icon: User,
    roles: [
      "Kitchen Manager",
      "Baker",
      "Counter Staff",
      "Delivery Coordinator",
    ],
  },
];

export function StaffSidebar({ role }: { role: StaffRole }) {
  const pathname = usePathname();
  const visibleLinks = STAFF_NAV_LINKS.filter((l) => l.roles.includes(role));

  return (
    <aside
      aria-label="Staff Navigation"
      className="hidden w-64 shrink-0 flex-col bg-[#231B18] text-[#F4F1EA] lg:fixed lg:inset-y-0 lg:left-0 lg:z-40 lg:flex"
    >
      <div className="flex h-18 items-center gap-3 border-b border-white/10 px-5">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#C7855A] text-[#231B18]">
          <Wheat className="h-5 w-5" />
        </span>
        <div>
          <span className="block font-serif text-base font-semibold leading-none">
            Crumb &amp; Hearth
          </span>
          <span className="mt-1 block text-[10px] font-bold uppercase tracking-[0.2em] text-[#D6A16D]">
            Staff &amp; Kitchen
          </span>
        </div>
      </div>

      <div className="border-b border-white/10 px-5 py-3">
        <p className="text-[10px] font-bold uppercase tracking-wider text-white/50">
          Active Role
        </p>
        <p className="mt-0.5 text-xs font-semibold text-[#D6A16D]">{role}</p>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto p-3">
        {visibleLinks.map(({ label, href, icon: Icon }) => {
          const active =
            pathname === href ||
            (href === "/staff/orders" && pathname?.startsWith("/staff/orders/"));
          return (
            <Link
              key={`${label}-${href}`}
              href={href}
              className={cn(
                "flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-colors",
                active
                  ? "bg-[#C7855A] text-[#231B18] font-semibold"
                  : "text-white/80 hover:bg-white/10 hover:text-white"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-4">
        <Link
          href="/"
          className="block text-center text-xs font-medium text-[#D6A16D] hover:text-white"
        >
          Public Storefront →
        </Link>
      </div>
    </aside>
  );
}
