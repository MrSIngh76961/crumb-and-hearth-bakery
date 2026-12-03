"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { MOCK_STAFF_MEMBERS } from "@/data/shared/staff";
import { useBakeryStore } from "@/context/BakeryStoreContext";
import { STAFF_NAV_LINKS, StaffSidebar } from "./StaffSidebar";
import { StaffHeader } from "./StaffHeader";
import { cn } from "@/lib/format";

export function StaffLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { staffMember, isHydrated } = useBakeryStore();
  const [mobileOpen, setMobileOpen] = useState(false);

  const activeStaff =
    (isHydrated ? staffMember : null) ?? MOCK_STAFF_MEMBERS[0];
  const visibleLinks = STAFF_NAV_LINKS.filter((l) =>
    l.roles.includes(activeStaff.role)
  );

  return (
    <div className="flex min-h-screen w-full overflow-x-clip bg-[#F4F1EA] text-[#231B18]">
      <StaffSidebar role={activeStaff.role} />

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 z-50 bg-black/50 lg:hidden"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 32 }}
              className="fixed bottom-0 left-0 top-0 z-50 flex w-72 flex-col bg-[#231B18] p-4 text-[#F4F1EA] lg:hidden"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div>
                  <p className="font-serif text-lg">Crumb &amp; Hearth</p>
                  <p className="text-[11px] font-bold text-[#D6A16D]">
                    {activeStaff.role}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close staff menu"
                  className="p-1 text-white/70 cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <nav className="mt-4 flex-1 space-y-1">
                {visibleLinks.map(({ label, href, icon: Icon }) => (
                  <Link
                    key={`${label}-${href}`}
                    href={href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium",
                      pathname === href
                        ? "bg-[#C7855A] text-[#231B18]"
                        : "text-white/80 hover:bg-white/10"
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    {label}
                  </Link>
                ))}
              </nav>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <div className="flex min-w-0 flex-1 flex-col lg:pl-64">
        <StaffHeader
          staff={activeStaff}
          onOpenMobileMenu={() => setMobileOpen(true)}
        />
        <main className="flex-1 p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
