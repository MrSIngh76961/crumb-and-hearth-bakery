"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  BarChart3,
  ChevronDown,
  ClipboardList,
  Croissant,
  FileText,
  FolderTree,
  LayoutDashboard,
  MapPin,
  Package,
  Settings,
  Tag,
  Truck,
  Users,
  Wheat,
} from "lucide-react";
import { cn } from "@/lib/format";

export interface AdminNavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
  children?: Array<{ label: string; href: string }>;
}

export const ADMIN_NAV_ITEMS: AdminNavItem[] = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { label: "Orders", href: "/admin/orders", icon: ClipboardList, badge: 12 },
  { label: "Products", href: "/admin/products", icon: Croissant },
  { label: "Categories", href: "/admin/categories", icon: FolderTree },
  { label: "Inventory", href: "/admin/inventory", icon: Package },
  { label: "Customers", href: "/admin/customers", icon: Users },
  { label: "Locations", href: "/admin/locations", icon: MapPin },
  { label: "Delivery & Pickup", href: "/admin/delivery", icon: Truck },
  { label: "Promotions", href: "/admin/promotions", icon: Tag },
  {
    label: "Content (CMS)",
    href: "/admin/content",
    icon: FileText,
    children: [
      { label: "Banners", href: "/admin/content?tab=banners" },
      { label: "Pages", href: "/admin/content?tab=pages" },
      { label: "Testimonials", href: "/admin/content?tab=testimonials" },
      { label: "FAQs", href: "/admin/content?tab=faqs" },
    ],
  },
  { label: "Reports", href: "/admin/reports", icon: BarChart3 },
  { label: "Settings", href: "/admin/settings", icon: Settings },
];

interface AdminSidebarProps {
  collapsed: boolean;
}

export function AdminSidebar({ collapsed }: AdminSidebarProps) {
  const pathname = usePathname();
  const [cmsOpen, setCmsOpen] = useState(
    pathname?.startsWith("/admin/content") ?? true
  );

  return (
    <aside
      aria-label="Admin Sidebar"
      className={cn(
        "hidden shrink-0 flex-col bg-[#352018] text-[#F8F3EA] transition-all duration-300 lg:fixed lg:inset-y-0 lg:left-0 lg:z-40 lg:flex",
        collapsed ? "w-20" : "w-64"
      )}
    >
      {/* Brand Header */}
      <div
        className={cn(
          "flex h-20 items-center border-b border-[#F8F3EA]/10 px-5",
          collapsed ? "justify-center" : "gap-3"
        )}
      >
        <Link
          href="/admin"
          className="flex items-center gap-3 overflow-hidden"
          title="Crumb & Hearth Bakery Admin"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#4A3027] text-[#D6A16D]">
            <Wheat className="h-5 w-5" />
          </span>
          {!collapsed && (
            <div className="min-w-0">
              <span className="block truncate font-serif text-lg leading-none text-[#F8F3EA]">
                Crumb &amp; Hearth
              </span>
              <span className="mt-1 block text-[9px] font-semibold uppercase tracking-[0.24em] text-[#D6A16D]">
                Bakery Admin
              </span>
            </div>
          )}
        </Link>
      </div>

      {/* Navigation */}
      <nav className="relative z-10 flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {ADMIN_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive =
            item.href === "/admin"
              ? pathname === "/admin"
              : pathname?.startsWith(item.href);

          if (item.children) {
            return (
              <div key={item.label} className="space-y-1">
                <button
                  type="button"
                  title={collapsed ? item.label : undefined}
                  onClick={() => setCmsOpen((prev) => !prev)}
                  className={cn(
                    "group relative flex w-full items-center rounded-xl px-3 py-2.5 text-xs font-medium transition-colors cursor-pointer",
                    collapsed ? "justify-center" : "justify-between",
                    isActive
                      ? "bg-[#C7855A]/25 text-[#F8F3EA]"
                      : "text-[#F8F3EA]/75 hover:bg-[#4A3027]/70 hover:text-[#F8F3EA]"
                  )}
                >
                  <span className="flex items-center gap-3">
                    <Icon
                      className={cn(
                        "h-4 w-4 shrink-0",
                        isActive ? "text-[#D6A16D]" : "text-[#F8F3EA]/65"
                      )}
                    />
                    {!collapsed && <span>{item.label}</span>}
                  </span>
                  {!collapsed && (
                    <ChevronDown
                      className={cn(
                        "h-3.5 w-3.5 text-[#F8F3EA]/60 transition-transform duration-200",
                        cmsOpen && "rotate-180"
                      )}
                    />
                  )}
                </button>

                <AnimatePresence initial={false}>
                  {!collapsed && cmsOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden pl-9"
                    >
                      <div className="space-y-1 border-l border-[#F8F3EA]/15 py-1 pl-3">
                        {item.children.map((sub) => (
                          <Link
                            key={sub.label}
                            href={sub.href}
                            className="block rounded-lg px-2.5 py-1.5 text-xs text-[#F8F3EA]/70 transition-colors hover:bg-[#4A3027]/60 hover:text-[#D6A16D]"
                          >
                            {sub.label}
                          </Link>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          }

          return (
            <Link
              key={item.href}
              href={item.href}
              title={collapsed ? item.label : undefined}
              className={cn(
                "group relative flex items-center rounded-xl px-3 py-2.5 text-xs font-medium transition-colors",
                collapsed ? "justify-center" : "justify-between",
                isActive
                  ? "bg-[#C7855A]/25 text-[#F8F3EA] shadow-xs"
                  : "text-[#F8F3EA]/75 hover:bg-[#4A3027]/70 hover:text-[#F8F3EA]"
              )}
            >
              <span className="flex items-center gap-3">
                <Icon
                  className={cn(
                    "h-4 w-4 shrink-0",
                    isActive ? "text-[#D6A16D]" : "text-[#F8F3EA]/65"
                  )}
                />
                {!collapsed && <span>{item.label}</span>}
              </span>

              {!collapsed && typeof item.badge === "number" && (
                <span className="rounded-full bg-[#C7855A] px-2 py-0.5 text-[10px] font-semibold text-[#F8F3EA]">
                  {item.badge}
                </span>
              )}

              {collapsed && typeof item.badge === "number" && (
                <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#C7855A]" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Bottom Sourdough Accent */}
      {!collapsed && (
        <div className="relative mt-auto h-28 overflow-hidden border-t border-[#F8F3EA]/10">
          <Image
            src="https://images.unsplash.com/photo-1586444248902-2f64eddc13df?auto=format&fit=crop&w=600&q=80"
            alt="Artisan sourdough loaf"
            fill
            sizes="256px"
            className="object-cover opacity-35"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#352018] via-[#352018]/65 to-[#352018]/90"
          />
          <div className="relative z-10 flex h-full flex-col justify-end p-4">
            <Link
              href="/"
              className="text-[11px] font-medium text-[#D6A16D] underline decoration-[#D6A16D]/50 underline-offset-4 hover:text-[#F8F3EA]"
            >
              View Public Storefront →
            </Link>
          </div>
        </div>
      )}
    </aside>
  );
}
