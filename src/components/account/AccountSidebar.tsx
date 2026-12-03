"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ClipboardList,
  LayoutDashboard,
  LogOut,
  MapPin,
  SlidersHorizontal,
  User,
} from "lucide-react";
import { useBakeryStore } from "@/context/BakeryStoreContext";
import { cn } from "@/lib/format";

const ACCOUNT_LINKS = [
  { href: "/account/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/account/orders", label: "My Orders", icon: ClipboardList },
  { href: "/account/profile", label: "Profile", icon: User },
  { href: "/account/addresses", label: "Addresses", icon: MapPin },
  { href: "/account/preferences", label: "Preferences", icon: SlidersHorizontal },
];

export function AccountSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { customer, isHydrated, logoutCustomer } = useBakeryStore();

  return (
    <aside className="rounded-2xl border border-[#dfd2c1] bg-[#fcf9f3] p-5 shadow-xs">
      <div className="border-b border-[#dfd2c1] pb-4">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#4a3027] font-serif text-base font-semibold text-[#f8f3ea]">
            {isHydrated ? customer.firstName.charAt(0) : "C"}
            {isHydrated ? customer.lastName.charAt(0) : "B"}
          </span>
          <div className="min-w-0">
            <p className="truncate font-serif text-base font-semibold text-[#29221f]">
              {isHydrated
                ? `${customer.firstName} ${customer.lastName}`
                : "Crumb & Hearth Guest"}
            </p>
            <p className="truncate text-xs text-[#6b5850]">
              {isHydrated ? customer.email : "Loading account..."}
            </p>
          </div>
        </div>
      </div>

      <nav
        aria-label="Customer Account Navigation"
        className="mt-4 flex flex-col gap-1"
      >
        {ACCOUNT_LINKS.map(({ href, label, icon: Icon }) => {
          const active =
            pathname === href ||
            (href === "/account/orders" &&
              pathname?.startsWith("/account/orders/"));
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-xs font-medium transition-colors",
                active
                  ? "bg-[#4a3027] text-[#f8f3ea]"
                  : "text-[#4a3027] hover:bg-[#efe5d8]"
              )}
            >
              <Icon
                className={cn(
                  "h-4 w-4",
                  active ? "text-[#c7855a]" : "text-[#c7855a]"
                )}
              />
              {label}
            </Link>
          );
        })}

        <button
          type="button"
          onClick={async () => {
            await logoutCustomer();
            router.push("/account/login");
            router.refresh();
          }}
          className="mt-2 flex items-center gap-3 rounded-xl border-t border-[#dfd2c1] px-3.5 pt-3 text-xs font-medium text-[#b44332] hover:bg-[#efe5d8]/60 cursor-pointer"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </nav>
    </aside>
  );
}
