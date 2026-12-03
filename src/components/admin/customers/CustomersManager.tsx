"use client";

import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Award,
  Calendar,
  Eye,
  Mail,
  Phone,
  Search,
  ShoppingBag,
  Users,
  X,
} from "lucide-react";
import {
  AdminCustomerRecord,
  INITIAL_CUSTOMERS,
} from "@/data/admin/modules";
import { cn, formatPrice } from "@/lib/format";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { AdminKpiCard } from "@/components/admin/ui/AdminKpiCard";
import { AdminEmptyState } from "@/components/admin/ui/AdminEmptyState";

export function CustomersManager() {
  const [customers] = useState<AdminCustomerRecord[]>(INITIAL_CUSTOMERS);
  const [search, setSearch] = useState("");
  const [tierFilter, setTierFilter] = useState<"All" | "VIP" | "Regular" | "New">(
    "All"
  );
  const [selectedCustomer, setSelectedCustomer] =
    useState<AdminCustomerRecord | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return customers.filter((c) => {
      if (tierFilter !== "All" && c.tier !== tierFilter) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q)
      );
    });
  }, [customers, search, tierFilter]);

  const totalSpend = useMemo(
    () => customers.reduce((sum, c) => sum + c.totalSpent, 0),
    [customers]
  );

  return (
    <AdminLayout>
      <div className="mx-auto max-w-[1400px] space-y-6">
        <div>
          <h1 className="font-serif text-3xl text-[#35251F] sm:text-4xl">
            Customers Directory
          </h1>
          <p className="mt-1 text-sm text-[#85776E]">
            View guest profiles, loyalty tiers, lifetime spending, and order
            history.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <AdminKpiCard
            label="Total Customers"
            value={customers.length}
            icon={<Users className="h-4 w-4 text-[#C7855A]" />}
            tone="peach"
          />
          <AdminKpiCard
            label="VIP Guests"
            value={customers.filter((c) => c.tier === "VIP").length}
            icon={<Award className="h-4 w-4 text-[#6D4CA5]" />}
            tone="lavender"
          />
          <AdminKpiCard
            label="Total Orders"
            value={customers.reduce((s, c) => s + c.totalOrders, 0)}
            icon={<ShoppingBag className="h-4 w-4 text-[#B9722D]" />}
            tone="amber"
          />
          <AdminKpiCard
            label="Lifetime Revenue"
            value={formatPrice(totalSpend)}
            icon={<Users className="h-4 w-4 text-[#2E7D4F]" />}
            tone="sage"
          />
        </div>

        <div className="flex flex-col gap-3 rounded-2xl border border-[#E5D8C8] bg-[#FFFCF7] p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-sm">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#85776E]" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search customer name, email, phone..."
              className="w-full rounded-xl border border-[#E5D8C8] bg-[#F8F3EA] py-2.5 pl-10 pr-4 text-sm focus:border-[#C7855A] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {(["All", "VIP", "Regular", "New"] as const).map((tier) => (
              <button
                key={tier}
                type="button"
                onClick={() => setTierFilter(tier)}
                className={cn(
                  "rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                  tierFilter === tier
                    ? "border-[#4A3027] bg-[#4A3027] text-[#F8F3EA]"
                    : "border-[#E5D8C8] bg-[#F8F3EA] text-[#35251F] hover:border-[#C7855A]"
                )}
              >
                {tier}
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <AdminEmptyState
            icon={<Users className="h-5 w-5" />}
            title="No customers found"
            description="Try clearing your search or tier filter."
            actionLabel="Reset Filters"
            onAction={() => {
              setSearch("");
              setTierFilter("All");
            }}
          />
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-[#E5D8C8] bg-[#FFFCF7] shadow-xs">
            <table className="w-full min-w-[780px] text-left text-xs">
              <thead>
                <tr className="border-b border-[#E5D8C8] bg-[#F8F3EA]/70 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#85776E]">
                  <th className="px-5 py-3.5">Customer</th>
                  <th className="px-4 py-3.5">Phone</th>
                  <th className="px-4 py-3.5">Tier</th>
                  <th className="px-4 py-3.5">Orders</th>
                  <th className="px-4 py-3.5">Total Spent</th>
                  <th className="px-4 py-3.5">Registered</th>
                  <th className="px-5 py-3.5 text-right">Profile</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFE5D8]">
                {filtered.map((cust) => (
                  <tr key={cust.id} className="hover:bg-[#F8F3EA]/55">
                    <td className="px-5 py-4">
                      <p className="font-serif text-sm font-semibold text-[#35251F]">
                        {cust.name}
                      </p>
                      <p className="text-[11px] text-[#85776E]">{cust.email}</p>
                    </td>
                    <td className="px-4 py-4 text-[#85776E]">{cust.phone}</td>
                    <td className="px-4 py-4">
                      <span
                        className={cn(
                          "rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider",
                          cust.tier === "VIP" && "bg-[#C7855A] text-[#F8F3EA]",
                          cust.tier === "Regular" &&
                            "bg-[#EFE5D8] text-[#4A3027]",
                          cust.tier === "New" && "bg-[#E6F4EA] text-[#1E6B3A]"
                        )}
                      >
                        {cust.tier}
                      </span>
                    </td>
                    <td className="px-4 py-4 font-semibold text-[#35251F]">
                      {cust.totalOrders}
                    </td>
                    <td className="px-4 py-4 font-serif text-sm font-semibold text-[#4A3027]">
                      {formatPrice(cust.totalSpent)}
                    </td>
                    <td className="px-4 py-4 text-[#85776E]">
                      {cust.registeredAt}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedCustomer(cust)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#E5D8C8] bg-[#F8F3EA] px-3 py-1.5 text-[11px] font-semibold text-[#4A3027] hover:border-[#4A3027] hover:bg-[#4A3027] hover:text-[#F8F3EA] cursor-pointer"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Customer Details Drawer */}
      <AnimatePresence>
        {selectedCustomer && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedCustomer(null)}
              className="fixed inset-0 z-50 bg-[#29221F]/55 backdrop-blur-[2px]"
            />
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 32 }}
              className="fixed bottom-0 right-0 top-0 z-50 flex w-full max-w-md flex-col border-l border-[#E5D8C8] bg-[#F8F3EA] shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-[#E5D8C8] bg-[#FFFCF7] px-6 py-5">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C7855A]">
                    {selectedCustomer.tier} Customer
                  </span>
                  <h2 className="mt-0.5 font-serif text-2xl text-[#35251F]">
                    {selectedCustomer.name}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedCustomer(null)}
                  aria-label="Close customer drawer"
                  className="rounded-full border border-[#E5D8C8] p-2 text-[#85776E] hover:text-[#35251F] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex-1 space-y-5 overflow-y-auto p-6">
                <div className="space-y-2 rounded-2xl border border-[#E5D8C8] bg-[#FFFCF7] p-5 text-xs text-[#85776E]">
                  <p className="flex items-center gap-2 text-[#35251F]">
                    <Mail className="h-3.5 w-3.5 text-[#C7855A]" />
                    {selectedCustomer.email}
                  </p>
                  <p className="flex items-center gap-2">
                    <Phone className="h-3.5 w-3.5 text-[#C7855A]" />
                    {selectedCustomer.phone}
                  </p>
                  <p className="flex items-center gap-2">
                    <Calendar className="h-3.5 w-3.5 text-[#C7855A]" />
                    Member since {selectedCustomer.registeredAt}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-2xl border border-[#E5D8C8] bg-[#FFFCF7] p-4">
                    <p className="text-[11px] text-[#85776E]">Total Orders</p>
                    <p className="mt-1 font-serif text-2xl font-semibold text-[#35251F]">
                      {selectedCustomer.totalOrders}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-[#E5D8C8] bg-[#FFFCF7] p-4">
                    <p className="text-[11px] text-[#85776E]">Total Spend</p>
                    <p className="mt-1 font-serif text-2xl font-semibold text-[#4A3027]">
                      {formatPrice(selectedCustomer.totalSpent)}
                    </p>
                  </div>
                </div>

                <div className="rounded-2xl border border-[#E5D8C8] bg-[#FFFCF7] p-5">
                  <h3 className="font-serif text-lg text-[#35251F]">
                    Order History
                  </h3>
                  <ul className="mt-3 divide-y divide-[#EFE5D8]">
                    {selectedCustomer.orderHistory.map((h) => (
                      <li
                        key={h.orderNumber}
                        className="flex items-center justify-between py-3 text-xs"
                      >
                        <div>
                          <p className="font-semibold text-[#C7855A]">
                            #{h.orderNumber}
                          </p>
                          <p className="text-[11px] text-[#85776E]">{h.date}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold text-[#35251F]">
                            {formatPrice(h.total)}
                          </p>
                          <p className="text-[11px] text-[#2E7D4F]">
                            {h.status}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </AdminLayout>
  );
}
