"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bell,
  ChevronDown,
  ExternalLink,
  LogOut,
  Menu,
  Search,
  Settings,
  User,
  Wheat,
} from "lucide-react";
import {
  AdminNotification,
  INITIAL_NOTIFICATIONS,
} from "@/data/admin/dashboard";
import { RECENT_ORDERS } from "@/data/admin/orders";
import { PRODUCTS } from "@/data/products";
import { cn } from "@/lib/format";
import { useToast } from "@/context/ToastContext";

interface AdminHeaderProps {
  onToggleDesktopSidebar: () => void;
  onOpenMobileNav: () => void;
}

export function AdminHeader({
  onToggleDesktopSidebar,
  onOpenMobileNav,
}: AdminHeaderProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [notifications, setNotifications] = useState<AdminNotification[]>(
    INITIAL_NOTIFICATIONS
  );
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const unreadCount = useMemo(
    () => notifications.filter((n) => n.unread).length,
    [notifications]
  );

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const orderMatches = RECENT_ORDERS.filter(
      (o) =>
        o.orderNumber.toLowerCase().includes(q) ||
        o.customer.toLowerCase().includes(q)
    )
      .slice(0, 3)
      .map((o) => ({
        label: `${o.orderNumber} · ${o.customer}`,
        sub: `${o.orderType} · ${o.status}`,
        href: "/admin/orders",
      }));

    const productMatches = PRODUCTS.filter((p) =>
      p.name.toLowerCase().includes(q)
    )
      .slice(0, 3)
      .map((p) => ({
        label: p.name,
        sub: p.category,
        href: "/admin/products",
      }));

    return [...orderMatches, ...productMatches];
  }, [searchQuery]);

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
    showToast({
      title: "Notifications cleared",
      description: "All alerts marked as read.",
      variant: "info",
    });
  };

  return (
    <header className="sticky top-0 z-30 flex h-20 items-center justify-between gap-4 border-b border-[#E5D8C8] bg-[#F8F3EA]/95 px-4 backdrop-blur-sm sm:px-8">
      {/* Subtle botanical wheat accent */}
      <Wheat
        aria-hidden="true"
        className="pointer-events-none absolute right-52 top-1 hidden h-16 w-16 rotate-12 text-[#D6A16D]/15 md:block"
      />

      {/* Left: Sidebar Toggle + Global Search */}
      <div className="flex flex-1 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileNav}
          aria-label="Open mobile navigation"
          className="rounded-xl border border-[#E5D8C8] bg-[#FFFCF7] p-2.5 text-[#4A3027] transition-colors hover:border-[#C7855A] lg:hidden cursor-pointer"
        >
          <Menu className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={onToggleDesktopSidebar}
          aria-label="Toggle sidebar width"
          className="hidden rounded-xl border border-[#E5D8C8] bg-[#FFFCF7] p-2.5 text-[#4A3027] transition-colors hover:border-[#C7855A] lg:inline-flex cursor-pointer"
        >
          <Menu className="h-4 w-4" />
        </button>

        {/* Global Search */}
        <div className="relative w-full max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#85776E]" />
          <label htmlFor="admin-global-search" className="sr-only">
            Search orders, products, customers
          </label>
          <input
            id="admin-global-search"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search orders, products, customers..."
            className="w-full rounded-xl border border-[#E5D8C8] bg-[#FFFCF7] py-2.5 pl-10 pr-4 text-sm text-[#35251F] placeholder:text-[#85776E]/75 focus:border-[#C7855A] focus:outline-none"
          />

          {searchQuery.trim() && (
            <div className="absolute left-0 right-0 top-full z-40 mt-2 overflow-hidden rounded-xl border border-[#E5D8C8] bg-[#FFFCF7] shadow-xl">
              {searchResults.length === 0 ? (
                <p className="px-4 py-3 text-xs text-[#85776E]">
                  No matching orders or products found.
                </p>
              ) : (
                <ul className="divide-y divide-[#E5D8C8]">
                  {searchResults.map((res) => (
                    <li key={res.label}>
                      <Link
                        href={res.href}
                        onClick={() => setSearchQuery("")}
                        className="flex items-center justify-between px-4 py-2.5 text-xs hover:bg-[#F8F3EA]"
                      >
                        <span className="font-medium text-[#35251F]">
                          {res.label}
                        </span>
                        <span className="text-[#85776E]">{res.sub}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Right: Date Display, Notifications & Profile */}
      <div className="relative z-10 flex items-center gap-2.5 sm:gap-3.5">
        <span className="hidden text-xs font-medium text-[#85776E] xl:inline">
          Thursday, Nov 26, 2026
        </span>

        {/* Notifications Dropdown */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setNotifOpen((prev) => !prev);
              setProfileOpen(false);
            }}
            aria-label="Open notifications"
            className="relative flex h-10 w-10 items-center justify-center rounded-full border border-[#E5D8C8] bg-[#FFFCF7] text-[#4A3027] transition-colors hover:border-[#C7855A] cursor-pointer"
          >
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#C7855A] px-1 text-[9px] font-bold text-[#F8F3EA]">
                {unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 top-full z-40 mt-2 w-80 overflow-hidden rounded-2xl border border-[#E5D8C8] bg-[#FFFCF7] shadow-2xl">
              <div className="flex items-center justify-between border-b border-[#E5D8C8] px-4 py-3">
                <span className="font-serif text-sm font-semibold text-[#35251F]">
                  Notifications
                </span>
                <button
                  type="button"
                  onClick={markAllRead}
                  className="text-[11px] font-medium text-[#C7855A] hover:text-[#4A3027] cursor-pointer"
                >
                  Mark all read
                </button>
              </div>
              <ul className="divide-y divide-[#E5D8C8]">
                {notifications.map((n) => (
                  <li key={n.id}>
                    <Link
                      href={n.href}
                      onClick={() => setNotifOpen(false)}
                      className={cn(
                        "block px-4 py-3 transition-colors hover:bg-[#F8F3EA]",
                        n.unread && "bg-[#F8F3EA]/70"
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-semibold text-[#35251F]">
                          {n.title}
                        </p>
                        <span className="text-[10px] text-[#85776E]">
                          {n.time}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-[#85776E]">
                        {n.detail}
                      </p>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Admin Profile Dropdown */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setProfileOpen((prev) => !prev);
              setNotifOpen(false);
            }}
            className="flex items-center gap-2 rounded-full border border-[#E5D8C8] bg-[#FFFCF7] py-1 pl-1.5 pr-3 transition-colors hover:border-[#C7855A] cursor-pointer"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#4A3027] font-serif text-xs font-semibold text-[#F8F3EA]">
              C
            </span>
            <span className="hidden text-xs font-semibold text-[#35251F] sm:inline">
              Admin
            </span>
            <ChevronDown className="h-3.5 w-3.5 text-[#85776E]" />
          </button>

          {profileOpen && (
            <div className="absolute right-0 top-full z-40 mt-2 w-56 overflow-hidden rounded-2xl border border-[#E5D8C8] bg-[#FFFCF7] p-1.5 shadow-2xl">
              <div className="border-b border-[#E5D8C8] px-3 py-2.5">
                <p className="text-xs font-semibold text-[#35251F]">
                  Henri Delacroix
                </p>
                <p className="text-[11px] text-[#85776E]">
                  admin@crumbandhearth.com
                </p>
              </div>
              <Link
                href="/admin/settings"
                onClick={() => setProfileOpen(false)}
                className="mt-1 flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs text-[#35251F] hover:bg-[#F8F3EA]"
              >
                <User className="h-3.5 w-3.5 text-[#C7855A]" />
                Profile &amp; Preferences
              </Link>
              <Link
                href="/admin/settings"
                onClick={() => setProfileOpen(false)}
                className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs text-[#35251F] hover:bg-[#F8F3EA]"
              >
                <Settings className="h-3.5 w-3.5 text-[#C7855A]" />
                Store Settings
              </Link>
              <Link
                href="/"
                onClick={() => setProfileOpen(false)}
                className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs text-[#35251F] hover:bg-[#F8F3EA]"
              >
                <ExternalLink className="h-3.5 w-3.5 text-[#C7855A]" />
                View Public Storefront
              </Link>
              <button
                type="button"
                onClick={async () => {
                  setProfileOpen(false);
                  await fetch("/api/v1/auth/logout", { method: "POST" });
                  showToast({
                    title: "Signed out",
                    description: "Admin session ended.",
                    variant: "info",
                  });
                  router.push("/admin/login");
                  router.refresh();
                }}
                className="mt-1 flex w-full items-center gap-2.5 rounded-xl border-t border-[#E5D8C8] px-3 py-2 text-xs text-[#b44332] hover:bg-[#F8F3EA] cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
