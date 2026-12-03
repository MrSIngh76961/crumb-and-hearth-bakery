"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import {
  AlertTriangle,
  History,
  Minus,
  Package,
  PackageCheck,
  PackageX,
  Plus,
  Search,
} from "lucide-react";
import {
  AdminProductItem,
  INITIAL_ADMIN_PRODUCTS,
  INITIAL_STOCK_HISTORY,
  StockAdjustmentLog,
} from "@/data/admin/modules";
import { cn } from "@/lib/format";
import { useToast } from "@/context/ToastContext";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { AdminKpiCard } from "@/components/admin/ui/AdminKpiCard";
import { AdminEmptyState } from "@/components/admin/ui/AdminEmptyState";

export function InventoryManager() {
  const { showToast } = useToast();
  const [items, setItems] = useState<AdminProductItem[]>(
    INITIAL_ADMIN_PRODUCTS
  );
  const [history, setHistory] = useState<StockAdjustmentLog[]>(
    INITIAL_STOCK_HISTORY
  );
  const [search, setSearch] = useState("");
  const [stockFilter, setStockFilter] = useState<
    "All" | "In Stock" | "Low Stock" | "Out of Stock"
  >("All");

  const kpis = useMemo(() => {
    const total = items.length;
    const inStock = items.filter((i) => i.stock > 6).length;
    const lowStock = items.filter((i) => i.stock > 0 && i.stock <= 6).length;
    const outOfStock = items.filter((i) => i.stock === 0).length;
    return { total, inStock, lowStock, outOfStock };
  }, [items]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (stockFilter === "In Stock" && item.stock <= 6) return false;
      if (stockFilter === "Low Stock" && (item.stock === 0 || item.stock > 6))
        return false;
      if (stockFilter === "Out of Stock" && item.stock > 0) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.sku.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [items, search, stockFilter]);

  const adjustStock = (
    product: AdminProductItem,
    delta: number,
    reason = "Manual kitchen adjustment"
  ) => {
    const nextQty = Math.max(0, product.stock + delta);
    const actualDelta = nextQty - product.stock;
    if (actualDelta === 0) return;

    setItems((prev) =>
      prev.map((i) =>
        i.id === product.id
          ? { ...i, stock: nextQty, available: nextQty > 0 }
          : i
      )
    );

    setHistory((prev) => [
      {
        id: `adj-${Date.now()}`,
        productName: product.name,
        change: actualDelta,
        reason,
        updatedBy: "Admin",
        timestamp: "Just now",
      },
      ...prev,
    ]);

    showToast({
      title: "Stock updated",
      description: `${product.name}: ${nextQty} units`,
      variant: "success",
    });
  };

  return (
    <AdminLayout>
      <div className="mx-auto max-w-[1400px] space-y-6">
        <div>
          <h1 className="font-serif text-3xl text-[#35251F] sm:text-4xl">
            Inventory Management
          </h1>
          <p className="mt-1 text-sm text-[#85776E]">
            Monitor daily bakehouse stock quantities, restock low batches, and
            track adjustment logs.
          </p>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <AdminKpiCard
            label="Tracked SKUs"
            value={kpis.total}
            icon={<Package className="h-4 w-4 text-[#C7855A]" />}
            tone="peach"
          />
          <AdminKpiCard
            label="Healthy Stock"
            value={kpis.inStock}
            subtitle="More than 6 units"
            icon={<PackageCheck className="h-4 w-4 text-[#2E7D4F]" />}
            tone="sage"
          />
          <AdminKpiCard
            label="Low Stock Alerts"
            value={kpis.lowStock}
            subtitle="1 – 6 units left"
            icon={<AlertTriangle className="h-4 w-4 text-[#B9722D]" />}
            tone="amber"
          />
          <AdminKpiCard
            label="Out of Stock"
            value={kpis.outOfStock}
            subtitle="Requires new bake batch"
            icon={<PackageX className="h-4 w-4 text-[#b44332]" />}
            tone="lavender"
          />
        </div>

        {/* Search & Filters */}
        <div className="flex flex-col gap-3 rounded-2xl border border-[#E5D8C8] bg-[#FFFCF7] p-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-sm">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#85776E]" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search SKU, product, or category..."
              className="w-full rounded-xl border border-[#E5D8C8] bg-[#F8F3EA] py-2.5 pl-10 pr-4 text-sm focus:border-[#C7855A] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {(["All", "In Stock", "Low Stock", "Out of Stock"] as const).map(
              (f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setStockFilter(f)}
                  className={cn(
                    "rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                    stockFilter === f
                      ? "border-[#4A3027] bg-[#4A3027] text-[#F8F3EA]"
                      : "border-[#E5D8C8] bg-[#F8F3EA] text-[#35251F] hover:border-[#C7855A]"
                  )}
                >
                  {f}
                </button>
              )
            )}
          </div>
        </div>

        {/* Two-column Inventory Table + Adjustment History */}
        <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-12">
          <div className="xl:col-span-8">
            {filtered.length === 0 ? (
              <AdminEmptyState
                icon={<Package className="h-5 w-5" />}
                title="No inventory items found"
                description="Try clearing your search or stock filter."
                actionLabel="Reset Filters"
                onAction={() => {
                  setSearch("");
                  setStockFilter("All");
                }}
              />
            ) : (
              <div className="overflow-x-auto rounded-2xl border border-[#E5D8C8] bg-[#FFFCF7] shadow-xs">
                <table className="w-full min-w-[640px] text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#E5D8C8] bg-[#F8F3EA]/70 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#85776E]">
                      <th className="px-5 py-3.5">Product</th>
                      <th className="px-4 py-3.5">SKU</th>
                      <th className="px-4 py-3.5">Status</th>
                      <th className="px-4 py-3.5">Available Qty</th>
                      <th className="px-5 py-3.5 text-right">Quick Restock</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EFE5D8]">
                    {filtered.map((item) => (
                      <tr key={item.id} className="hover:bg-[#F8F3EA]/55">
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <div className="relative h-10 w-12 shrink-0 overflow-hidden rounded-lg border border-[#E5D8C8]">
                              <Image
                                src={item.image}
                                alt={item.name}
                                fill
                                sizes="48px"
                                className="object-cover"
                              />
                            </div>
                            <div>
                              <p className="font-serif text-sm font-semibold text-[#35251F]">
                                {item.name}
                              </p>
                              <p className="text-[11px] text-[#85776E]">
                                {item.category}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3.5 font-mono text-[11px] text-[#85776E]">
                          {item.sku}
                        </td>
                        <td className="px-4 py-3.5">
                          <span
                            className={cn(
                              "rounded-full px-2.5 py-1 text-[11px] font-semibold",
                              item.stock === 0
                                ? "bg-red-900/10 text-[#b44332]"
                                : item.stock <= 6
                                  ? "bg-[#FEF3DF] text-[#9A5B13]"
                                  : "bg-[#E6F4EA] text-[#1E6B3A]"
                            )}
                          >
                            {item.stock === 0
                              ? "Out of Stock"
                              : item.stock <= 6
                                ? "Low Stock"
                                : "In Stock"}
                          </span>
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="inline-flex items-center rounded-lg border border-[#E5D8C8] bg-[#F8F3EA]">
                            <button
                              type="button"
                              onClick={() =>
                                adjustStock(item, -1, "Sold / Counter removal")
                              }
                              aria-label={`Decrease stock for ${item.name}`}
                              className="px-2 py-1 text-[#4A3027] hover:bg-[#EFE5D8] cursor-pointer"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="min-w-8 text-center font-semibold text-[#35251F]">
                              {item.stock}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                adjustStock(item, 1, "Single unit restock")
                              }
                              aria-label={`Increase stock for ${item.name}`}
                              className="px-2 py-1 text-[#4A3027] hover:bg-[#EFE5D8] cursor-pointer"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <button
                            type="button"
                            onClick={() =>
                              adjustStock(item, 12, "Fresh oven batch (+12)")
                            }
                            className="rounded-full border border-[#4A3027] px-3 py-1 text-[11px] font-semibold text-[#4A3027] transition-colors hover:bg-[#4A3027] hover:text-[#F8F3EA] cursor-pointer"
                          >
                            +12 Batch
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Adjustment History Log */}
          <aside className="rounded-2xl border border-[#E5D8C8] bg-[#FFFCF7] p-5 shadow-xs xl:col-span-4">
            <div className="flex items-center justify-between border-b border-[#E5D8C8] pb-3.5">
              <h2 className="font-serif text-lg text-[#35251F]">
                Adjustment History
              </h2>
              <History className="h-4 w-4 text-[#C7855A]" />
            </div>

            <ul className="mt-4 space-y-3">
              {history.slice(0, 8).map((log) => (
                <li
                  key={log.id}
                  className="rounded-xl border border-[#EFE5D8] bg-[#F8F3EA]/70 p-3 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-[#35251F]">
                      {log.productName}
                    </span>
                    <span
                      className={cn(
                        "font-semibold",
                        log.change > 0 ? "text-[#2E7D4F]" : "text-[#b44332]"
                      )}
                    >
                      {log.change > 0 ? `+${log.change}` : log.change}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-[#85776E]">{log.reason}</p>
                  <p className="mt-1 text-[10px] text-[#85776E]">
                    {log.updatedBy} · {log.timestamp}
                  </p>
                </li>
              ))}
            </ul>
          </aside>
        </div>
      </div>
    </AdminLayout>
  );
}
