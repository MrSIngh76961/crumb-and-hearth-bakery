"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Wheat, X } from "lucide-react";
import { ADMIN_NAV_ITEMS } from "./AdminSidebar";
import { cn } from "@/lib/format";

interface AdminMobileNavProps {
  open: boolean;
  onClose: () => void;
}

export function AdminMobileNav({ open, onClose }: AdminMobileNavProps) {
  const pathname = usePathname();
  const [cmsOpen, setCmsOpen] = useState(false);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-[#29221F]/60 backdrop-blur-[2px] lg:hidden"
          />

          <motion.aside
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 32 }}
            aria-label="Mobile Admin Navigation"
            className="fixed bottom-0 left-0 top-0 z-50 flex w-72 flex-col bg-[#352018] text-[#F8F3EA] shadow-2xl lg:hidden"
          >
            <div className="flex h-20 items-center justify-between border-b border-[#F8F3EA]/10 px-5">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#4A3027] text-[#D6A16D]">
                  <Wheat className="h-5 w-5" />
                </span>
                <div>
                  <span className="block font-serif text-lg leading-none">
                    Crumb &amp; Hearth
                  </span>
                  <span className="mt-1 block text-[9px] font-semibold uppercase tracking-[0.22em] text-[#D6A16D]">
                    Bakery Admin
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close navigation"
                className="p-1.5 text-[#F8F3EA]/70 hover:text-[#F8F3EA] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
              {ADMIN_NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive =
                  item.href === "/admin"
                    ? pathname === "/admin"
                    : pathname?.startsWith(item.href);

                if (item.children) {
                  return (
                    <div key={item.label}>
                      <button
                        type="button"
                        onClick={() => setCmsOpen((prev) => !prev)}
                        className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-xs font-medium text-[#F8F3EA]/80 hover:bg-[#4A3027]/70 cursor-pointer"
                      >
                        <span className="flex items-center gap-3">
                          <Icon className="h-4 w-4 text-[#D6A16D]" />
                          {item.label}
                        </span>
                        <ChevronDown
                          className={cn(
                            "h-3.5 w-3.5 transition-transform",
                            cmsOpen && "rotate-180"
                          )}
                        />
                      </button>
                      {cmsOpen && (
                        <div className="space-y-1 pl-10 py-1">
                          {item.children.map((sub) => (
                            <Link
                              key={sub.label}
                              href={sub.href}
                              onClick={onClose}
                              className="block rounded-lg px-2 py-1.5 text-xs text-[#F8F3EA]/70 hover:text-[#D6A16D]"
                            >
                              {sub.label}
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                }

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={onClose}
                    className={cn(
                      "flex items-center justify-between rounded-xl px-3 py-2.5 text-xs font-medium transition-colors",
                      isActive
                        ? "bg-[#C7855A]/25 text-[#F8F3EA]"
                        : "text-[#F8F3EA]/75 hover:bg-[#4A3027]/70"
                    )}
                  >
                    <span className="flex items-center gap-3">
                      <Icon
                        className={cn(
                          "h-4 w-4",
                          isActive ? "text-[#D6A16D]" : "text-[#F8F3EA]/65"
                        )}
                      />
                      {item.label}
                    </span>
                    {typeof item.badge === "number" && (
                      <span className="rounded-full bg-[#C7855A] px-2 py-0.5 text-[10px] font-semibold">
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>

            <div className="border-t border-[#F8F3EA]/10 p-4">
              <Link
                href="/"
                onClick={onClose}
                className="block text-center text-xs font-medium text-[#D6A16D] hover:text-[#F8F3EA]"
              >
                View Public Storefront →
              </Link>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
