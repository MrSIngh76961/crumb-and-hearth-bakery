"use client";

import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Clock,
  Eye,
  RefreshCw,
  Search,
  ShoppingBag,
  Truck,
  X,
} from "lucide-react";
import {
  RecentOrderRecord,
  RecentOrderStatus,
} from "@/data/admin/orders";
import { SharedOrderStatus } from "@/types/panels";
import { cn, formatPrice } from "@/lib/format";
import { useToast } from "@/context/ToastContext";
import { useBakeryStore } from "@/context/BakeryStoreContext";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { OrderDetailsDrawer } from "./OrderDetailsDrawer";
import { ConfirmDialog } from "@/components/admin/ui/ConfirmDialog";

const PAGE_SIZE = 6;

const STATUS_FILTERS: Array<RecentOrderStatus | "All"> = [
  "All",
  "Pending",
  "Preparing",
  "Ready",
  "Out for Delivery",
  "Completed",
  "Cancelled",
];

function statusBadgeClasses(status: RecentOrderStatus): string {
  switch (status) {
    case "Pending":
      return "bg-[#EFE5D8] text-[#4A3027]";
    case "Preparing":
      return "bg-[#FEF3DF] text-[#9A5B13]";
    case "Ready":
      return "bg-[#E6F4EA] text-[#1E6B3A]";
    case "Out for Delivery":
      return "bg-[#E8F0FE] text-[#1956B4]";
    case "Completed":
      return "bg-[#E9F5EC] text-[#2E7D4F]";
    case "Cancelled":
      return "bg-red-900/10 text-red-800";
  }
}

export function OrdersManager() {
  const { showToast } = useToast();
  const { orders: sharedOrders, updateOrderStatus } = useBakeryStore();

  const orders: RecentOrderRecord[] = useMemo(
    () =>
      sharedOrders.map((o) => ({
        id: o.id,
        orderNumber: o.orderNumber,
        customer: o.customerName,
        email: o.customerEmail,
        phone: o.customerPhone,
        orderType: o.orderType,
        pickupLocation: o.pickupLocation,
        deliveryAddress: o.deliveryAddress,
        scheduledDate: o.scheduledDate,
        scheduledTime: o.requiredTime,
        dateGroup: o.dateGroup,
        items: o.items,
        subtotal: o.subtotal,
        deliveryFee: o.deliveryFee,
        total: o.total,
        status:
          o.status === "New" || o.status === "Accepted"
            ? "Pending"
            : (o.status as RecentOrderStatus),
        time: o.receivedTime,
        itemsSummary: o.items
          .map((i) => `${i.quantity}× ${i.name}`)
          .join(", "),
        notes: o.specialInstructions,
      })),
    [sharedOrders]
  );

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<RecentOrderStatus | "All">(
    "All"
  );
  const [typeFilter, setTypeFilter] = useState<"All" | "Pickup" | "Delivery">(
    "All"
  );
  const [dateFilter, setDateFilter] = useState<
    "All" | "Today" | "Yesterday" | "Earlier"
  >("All");
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<RecentOrderRecord | null>(
    null
  );
  const [pendingCancelId, setPendingCancelId] = useState<string | null>(null);

  // Live KPI metrics
  const kpis = useMemo(() => {
    const totalCount = orders.length;
    const activeCount = orders.filter(
      (o) => o.status === "Pending" || o.status === "Preparing"
    ).length;
    const readyCount = orders.filter(
      (o) => o.status === "Ready" || o.status === "Out for Delivery"
    ).length;
    const completedRevenue = orders
      .filter((o) => o.status !== "Cancelled")
      .reduce((sum, o) => sum + o.total, 0);

    return { totalCount, activeCount, readyCount, completedRevenue };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orders.filter((order) => {
      if (statusFilter !== "All" && order.status !== statusFilter) return false;
      if (typeFilter !== "All" && order.orderType !== typeFilter) return false;
      if (dateFilter !== "All" && order.dateGroup !== dateFilter) return false;
      if (!q) return true;
      return (
        order.orderNumber.toLowerCase().includes(q) ||
        order.customer.toLowerCase().includes(q) ||
        order.email.toLowerCase().includes(q)
      );
    });
  }, [orders, searchQuery, statusFilter, typeFilter, dateFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredOrders.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedOrders = filteredOrders.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const applyStatusChange = (orderId: string, nextStatus: RecentOrderStatus) => {
    const mapped: SharedOrderStatus =
      nextStatus === "Pending" ? "New" : (nextStatus as SharedOrderStatus);
    updateOrderStatus(orderId, mapped);
    if (selectedOrder?.id === orderId) {
      setSelectedOrder({ ...selectedOrder, status: nextStatus });
    }
  };

  const handleStatusChange = (orderId: string, nextStatus: RecentOrderStatus) => {
    if (nextStatus === "Cancelled") {
      setPendingCancelId(orderId);
      return;
    }
    applyStatusChange(orderId, nextStatus);
  };

  const handleResetFilters = () => {
    setSearchQuery("");
    setStatusFilter("All");
    setTypeFilter("All");
    setDateFilter("All");
    setCurrentPage(1);
  };

  const handleSimulateRefresh = () => {
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      showToast({
        title: "Orders synced",
        description: "Showing latest bakehouse orders.",
        variant: "info",
      });
    }, 450);
  };

  return (
    <AdminLayout>
      <div className="mx-auto max-w-[1400px] space-y-6">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="font-serif text-3xl text-[#35251F] sm:text-4xl">
              Orders Management
            </h1>
            <p className="mt-1 text-sm text-[#85776E]">
              Track pickup and local delivery orders, inspect items, and update
              kitchen statuses.
            </p>
          </div>

          <button
            type="button"
            onClick={handleSimulateRefresh}
            className="inline-flex items-center gap-2 self-start rounded-xl border border-[#E5D8C8] bg-[#FFFCF7] px-4 py-2.5 text-xs font-semibold text-[#35251F] transition-colors hover:border-[#C7855A] sm:self-auto cursor-pointer"
          >
            <RefreshCw
              className={cn("h-3.5 w-3.5 text-[#C7855A]", isLoading && "animate-spin")}
            />
            Refresh Queue
          </button>
        </div>

        {/* 1. Orders Overview KPI Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-2xl border border-[#EFE0CF] bg-[#FDF5EC] p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#85776E]">
                Total Orders
              </span>
              <ClipboardList className="h-4 w-4 text-[#C7855A]" />
            </div>
            <p className="mt-2 font-serif text-3xl font-semibold text-[#35251F]">
              {kpis.totalCount}
            </p>
            <p className="mt-1 text-xs text-[#85776E]">All recorded orders</p>
          </div>

          <div className="rounded-2xl border border-[#F1DFC7] bg-[#FEF6EB] p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#85776E]">
                In Kitchen (Pending / Preparing)
              </span>
              <Clock className="h-4 w-4 text-[#B9722D]" />
            </div>
            <p className="mt-2 font-serif text-3xl font-semibold text-[#35251F]">
              {kpis.activeCount}
            </p>
            <p className="mt-1 text-xs text-[#9A5B13]">Requires attention</p>
          </div>

          <div className="rounded-2xl border border-[#E4DAF0] bg-[#F4EFF9] p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#85776E]">
                Ready / Out for Delivery
              </span>
              <Truck className="h-4 w-4 text-[#6D4CA5]" />
            </div>
            <p className="mt-2 font-serif text-3xl font-semibold text-[#35251F]">
              {kpis.readyCount}
            </p>
            <p className="mt-1 text-xs text-[#6D4CA5]">Awaiting handoff</p>
          </div>

          <div className="rounded-2xl border border-[#DCEAD9] bg-[#EFF6EE] p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#85776E]">
                Order Revenue
              </span>
              <CheckCircle2 className="h-4 w-4 text-[#2E7D4F]" />
            </div>
            <p className="mt-2 font-serif text-3xl font-semibold text-[#35251F]">
              {formatPrice(kpis.completedRevenue)}
            </p>
            <p className="mt-1 text-xs text-[#2E7D4F]">Excludes cancelled</p>
          </div>
        </div>

        {/* 2. Search & Filter Toolbar */}
        <div className="space-y-4 rounded-2xl border border-[#E5D8C8] bg-[#FFFCF7] p-5 shadow-[0_6px_22px_rgba(53,32,24,0.04)]">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            {/* Search */}
            <div className="relative w-full lg:max-w-sm">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#85776E]" />
              <label htmlFor="orders-search" className="sr-only">
                Search by order number or customer
              </label>
              <input
                id="orders-search"
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search order # (CH-1048) or customer..."
                className="w-full rounded-xl border border-[#E5D8C8] bg-[#F8F3EA] py-2.5 pl-10 pr-9 text-sm text-[#35251F] placeholder:text-[#85776E]/75 focus:border-[#C7855A] focus:bg-white focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setCurrentPage(1);
                  }}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#85776E] hover:text-[#35251F] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* Type & Date Dropdowns */}
            <div className="flex flex-wrap items-center gap-3">
              <select
                aria-label="Filter by order type"
                value={typeFilter}
                onChange={(e) => {
                  setTypeFilter(
                    e.target.value as "All" | "Pickup" | "Delivery"
                  );
                  setCurrentPage(1);
                }}
                className="rounded-xl border border-[#E5D8C8] bg-[#F8F3EA] px-3.5 py-2.5 text-xs font-medium text-[#35251F] focus:border-[#C7855A] focus:outline-none"
              >
                <option value="All">All Types</option>
                <option value="Pickup">Pickup Only</option>
                <option value="Delivery">Delivery Only</option>
              </select>

              <select
                aria-label="Filter by date"
                value={dateFilter}
                onChange={(e) => {
                  setDateFilter(
                    e.target.value as "All" | "Today" | "Yesterday" | "Earlier"
                  );
                  setCurrentPage(1);
                }}
                className="rounded-xl border border-[#E5D8C8] bg-[#F8F3EA] px-3.5 py-2.5 text-xs font-medium text-[#35251F] focus:border-[#C7855A] focus:outline-none"
              >
                <option value="All">All Dates</option>
                <option value="Today">Today (Nov 27)</option>
                <option value="Yesterday">Yesterday (Nov 26)</option>
                <option value="Earlier">Earlier</option>
              </select>
            </div>
          </div>

          {/* Status Filter Pills */}
          <div className="flex flex-wrap gap-2 border-t border-[#EFE5D8] pt-4">
            {STATUS_FILTERS.map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => {
                  setStatusFilter(status);
                  setCurrentPage(1);
                }}
                className={cn(
                  "rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                  statusFilter === status
                    ? "border-[#4A3027] bg-[#4A3027] text-[#F8F3EA]"
                    : "border-[#E5D8C8] bg-[#F8F3EA] text-[#35251F] hover:border-[#C7855A]"
                )}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        {/* 3. Orders Data Table / Loading / Empty States */}
        <div className="overflow-hidden rounded-2xl border border-[#E5D8C8] bg-[#FFFCF7] shadow-[0_6px_24px_rgba(53,32,24,0.04)]">
          {isLoading ? (
            <div className="space-y-3 p-6">
              {Array.from({ length: 5 }).map((_, i) => (
                <div
                  key={i}
                  className="h-14 animate-pulse rounded-xl bg-[#EFE5D8]/70"
                />
              ))}
            </div>
          ) : paginatedOrders.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F8F3EA] text-[#C7855A]">
                <ClipboardList className="h-5 w-5" />
              </div>
              <h2 className="font-serif text-xl text-[#35251F]">
                No matching orders found
              </h2>
              <p className="mt-1 max-w-sm text-xs text-[#85776E]">
                Try clearing your search query or adjusting the status, order
                type, and date filters.
              </p>
              <button
                type="button"
                onClick={handleResetFilters}
                className="mt-5 rounded-full border border-[#4A3027] px-5 py-2 text-xs font-semibold text-[#4A3027] transition-colors hover:bg-[#4A3027] hover:text-[#F8F3EA] cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[840px] text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#E5D8C8] bg-[#F8F3EA]/70 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#85776E]">
                      <th className="px-5 py-3.5">Order #</th>
                      <th className="px-4 py-3.5">Customer</th>
                      <th className="px-4 py-3.5">Type</th>
                      <th className="px-4 py-3.5">Schedule</th>
                      <th className="px-4 py-3.5">Items</th>
                      <th className="px-4 py-3.5">Total</th>
                      <th className="px-4 py-3.5">Status</th>
                      <th className="px-5 py-3.5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EFE5D8]">
                    {paginatedOrders.map((order) => (
                      <tr
                        key={order.id}
                        className="transition-colors hover:bg-[#F8F3EA]/55"
                      >
                        <td className="px-5 py-4 font-semibold text-[#C7855A]">
                          <button
                            type="button"
                            onClick={() => setSelectedOrder(order)}
                            className="hover:underline cursor-pointer"
                          >
                            {order.orderNumber}
                          </button>
                        </td>
                        <td className="px-4 py-4">
                          <p className="font-semibold text-[#35251F]">
                            {order.customer}
                          </p>
                          <p className="text-[11px] text-[#85776E]">
                            {order.email}
                          </p>
                        </td>
                        <td className="px-4 py-4">
                          <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5D8C8] bg-[#F8F3EA] px-2.5 py-1 text-[11px] font-medium text-[#4A3027]">
                            {order.orderType === "Pickup" ? (
                              <ShoppingBag className="h-3 w-3 text-[#C7855A]" />
                            ) : (
                              <Truck className="h-3 w-3 text-[#C7855A]" />
                            )}
                            {order.orderType}
                          </span>
                        </td>
                        <td className="px-4 py-4 text-[#85776E]">
                          <p className="font-medium text-[#35251F]">
                            {order.scheduledDate}
                          </p>
                          <p className="text-[11px]">{order.scheduledTime}</p>
                        </td>
                        <td className="max-w-[200px] truncate px-4 py-4 text-[#85776E]">
                          {order.itemsSummary}
                        </td>
                        <td className="px-4 py-4 font-serif text-sm font-semibold text-[#35251F]">
                          {formatPrice(order.total)}
                        </td>
                        <td className="px-4 py-4">
                          <select
                            aria-label={`Update status for ${order.orderNumber}`}
                            value={order.status}
                            onChange={(e) =>
                              handleStatusChange(
                                order.id,
                                e.target.value as RecentOrderStatus
                              )
                            }
                            className={cn(
                              "rounded-full border border-transparent px-3 py-1 text-[11px] font-semibold focus:border-[#C7855A] focus:outline-none cursor-pointer",
                              statusBadgeClasses(order.status)
                            )}
                          >
                            {STATUS_FILTERS.filter((s) => s !== "All").map(
                              (s) => (
                                <option
                                  key={s}
                                  value={s}
                                  className="bg-[#FFFCF7] text-[#35251F]"
                                >
                                  {s}
                                </option>
                              )
                            )}
                          </select>
                        </td>
                        <td className="px-5 py-4 text-right">
                          <button
                            type="button"
                            onClick={() => setSelectedOrder(order)}
                            className="inline-flex items-center gap-1.5 rounded-full border border-[#E5D8C8] bg-[#F8F3EA] px-3 py-1.5 text-[11px] font-semibold text-[#4A3027] transition-colors hover:border-[#4A3027] hover:bg-[#4A3027] hover:text-[#F8F3EA] cursor-pointer"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            Details
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* 4. Pagination Footer */}
              <div className="flex flex-col items-center justify-between gap-3 border-t border-[#E5D8C8] bg-[#F8F3EA]/50 px-5 py-3.5 text-xs text-[#85776E] sm:flex-row">
                <p>
                  Showing{" "}
                  <span className="font-semibold text-[#35251F]">
                    {(safePage - 1) * PAGE_SIZE + 1}
                  </span>
                  –
                  <span className="font-semibold text-[#35251F]">
                    {Math.min(safePage * PAGE_SIZE, filteredOrders.length)}
                  </span>{" "}
                  of{" "}
                  <span className="font-semibold text-[#35251F]">
                    {filteredOrders.length}
                  </span>{" "}
                  orders
                </p>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={safePage <= 1}
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    aria-label="Previous page"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5D8C8] bg-[#FFFCF7] text-[#35251F] transition-colors hover:border-[#C7855A] disabled:opacity-40 cursor-pointer"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>

                  {Array.from({ length: totalPages }).map((_, idx) => {
                    const page = idx + 1;
                    return (
                      <button
                        key={page}
                        type="button"
                        onClick={() => setCurrentPage(page)}
                        className={cn(
                          "h-8 min-w-8 rounded-lg border px-2 text-xs font-semibold transition-colors cursor-pointer",
                          safePage === page
                            ? "border-[#4A3027] bg-[#4A3027] text-[#F8F3EA]"
                            : "border-[#E5D8C8] bg-[#FFFCF7] text-[#35251F] hover:border-[#C7855A]"
                        )}
                      >
                        {page}
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    disabled={safePage >= totalPages}
                    onClick={() =>
                      setCurrentPage((p) => Math.min(totalPages, p + 1))
                    }
                    aria-label="Next page"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5D8C8] bg-[#FFFCF7] text-[#35251F] transition-colors hover:border-[#C7855A] disabled:opacity-40 cursor-pointer"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Order Details Drawer */}
      <OrderDetailsDrawer
        order={selectedOrder}
        onClose={() => setSelectedOrder(null)}
        onUpdateStatus={handleStatusChange}
      />

      <ConfirmDialog
        open={Boolean(pendingCancelId)}
        title="Cancel Bakery Order?"
        description="Are you sure you want to mark this order as Cancelled? The customer will be notified once backend integration is connected."
        confirmLabel="Yes, Cancel Order"
        onCancel={() => setPendingCancelId(null)}
        onConfirm={() => {
          if (pendingCancelId) {
            applyStatusChange(pendingCancelId, "Cancelled");
            setPendingCancelId(null);
          }
        }}
      />
    </AdminLayout>
  );
}
