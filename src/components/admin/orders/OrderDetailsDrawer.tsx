"use client";

import React, { useEffect } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import {
  Clock,
  Mail,
  MapPin,
  Phone,
  ShoppingBag,
  Truck,
  User,
  X,
} from "lucide-react";
import {
  RecentOrderRecord,
  RecentOrderStatus,
} from "@/data/admin/orders";
import { cn, formatPrice } from "@/lib/format";

const STATUS_OPTIONS: RecentOrderStatus[] = [
  "Pending",
  "Preparing",
  "Ready",
  "Out for Delivery",
  "Completed",
  "Cancelled",
];

interface OrderDetailsDrawerProps {
  order: RecentOrderRecord | null;
  onClose: () => void;
  onUpdateStatus: (orderId: string, status: RecentOrderStatus) => void;
}

export function OrderDetailsDrawer({
  order,
  onClose,
  onUpdateStatus,
}: OrderDetailsDrawerProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && order) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [order, onClose]);

  return (
    <AnimatePresence>
      {order && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-[#29221F]/55 backdrop-blur-[2px]"
          />

          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label={`Order details for ${order.orderNumber}`}
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 32 }}
            className="fixed bottom-0 right-0 top-0 z-50 flex w-full max-w-lg flex-col border-l border-[#E5D8C8] bg-[#F8F3EA] shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#E5D8C8] bg-[#FFFCF7] px-6 py-5">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C7855A]">
                  Order Details
                </p>
                <h2 className="mt-0.5 font-serif text-2xl text-[#35251F]">
                  #{order.orderNumber}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close order details"
                className="rounded-full border border-[#E5D8C8] p-2 text-[#85776E] transition-colors hover:border-[#4A3027] hover:text-[#35251F] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 space-y-6 overflow-y-auto p-6">
              {/* Status Management */}
              <div className="rounded-2xl border border-[#E5D8C8] bg-[#FFFCF7] p-4">
                <label
                  htmlFor="drawer-status-select"
                  className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#85776E]"
                >
                  Update Order Status
                </label>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {STATUS_OPTIONS.map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => onUpdateStatus(order.id, st)}
                      className={cn(
                        "rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
                        order.status === st
                          ? "border-[#4A3027] bg-[#4A3027] text-[#F8F3EA]"
                          : "border-[#E5D8C8] bg-[#F8F3EA] text-[#35251F] hover:border-[#C7855A]"
                      )}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              {/* Customer Information */}
              <div className="rounded-2xl border border-[#E5D8C8] bg-[#FFFCF7] p-5">
                <h3 className="font-serif text-lg text-[#35251F]">
                  Customer Information
                </h3>
                <div className="mt-3 space-y-2 text-xs text-[#85776E]">
                  <p className="flex items-center gap-2.5 font-medium text-[#35251F]">
                    <User className="h-3.5 w-3.5 text-[#C7855A]" />
                    {order.customer}
                  </p>
                  <p className="flex items-center gap-2.5">
                    <Mail className="h-3.5 w-3.5 text-[#C7855A]" />
                    {order.email}
                  </p>
                  <p className="flex items-center gap-2.5">
                    <Phone className="h-3.5 w-3.5 text-[#C7855A]" />
                    {order.phone}
                  </p>
                </div>
              </div>

              {/* Fulfillment & Schedule */}
              <div className="rounded-2xl border border-[#E5D8C8] bg-[#FFFCF7] p-5">
                <div className="flex items-center justify-between">
                  <h3 className="font-serif text-lg text-[#35251F]">
                    Fulfillment Details
                  </h3>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5D8C8] bg-[#F8F3EA] px-3 py-1 text-[11px] font-semibold text-[#4A3027]">
                    {order.orderType === "Pickup" ? (
                      <ShoppingBag className="h-3 w-3 text-[#C7855A]" />
                    ) : (
                      <Truck className="h-3 w-3 text-[#C7855A]" />
                    )}
                    {order.orderType}
                  </span>
                </div>
                <div className="mt-3 space-y-2 text-xs text-[#85776E]">
                  <p className="flex items-start gap-2.5 text-[#35251F]">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C7855A]" />
                    <span>
                      {order.orderType === "Pickup"
                        ? order.pickupLocation
                        : order.deliveryAddress}
                    </span>
                  </p>
                  <p className="flex items-center gap-2.5">
                    <Clock className="h-3.5 w-3.5 text-[#C7855A]" />
                    <span>
                      {order.scheduledDate} · {order.scheduledTime}
                    </span>
                  </p>
                </div>
                {order.notes && (
                  <p className="mt-3 rounded-xl border border-[#C7855A]/30 bg-[#F8F3EA] p-3 text-xs text-[#4A3027]">
                    <strong>Guest Note:</strong> {order.notes}
                  </p>
                )}
              </div>

              {/* Ordered Products */}
              <div className="rounded-2xl border border-[#E5D8C8] bg-[#FFFCF7] p-5">
                <h3 className="font-serif text-lg text-[#35251F]">
                  Ordered Items
                </h3>
                <ul className="mt-3 divide-y divide-[#EFE5D8]">
                  {order.items.map((item) => (
                    <li
                      key={item.productId}
                      className="flex items-center justify-between gap-3 py-3"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="relative h-12 w-14 shrink-0 overflow-hidden rounded-lg border border-[#E5D8C8] bg-[#EFE5D8]">
                          <Image
                            src={item.image}
                            alt={item.name}
                            fill
                            sizes="56px"
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-[#35251F]">
                            {item.name}
                          </p>
                          <p className="text-[11px] text-[#85776E]">
                            {item.quantity} × {formatPrice(item.price)}
                          </p>
                        </div>
                      </div>
                      <span className="shrink-0 text-xs font-semibold text-[#35251F]">
                        {formatPrice(item.price * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>

                <dl className="mt-4 space-y-2 border-t border-[#E5D8C8] pt-4 text-xs">
                  <div className="flex justify-between text-[#85776E]">
                    <dt>Subtotal</dt>
                    <dd className="text-[#35251F]">
                      {formatPrice(order.subtotal)}
                    </dd>
                  </div>
                  <div className="flex justify-between text-[#85776E]">
                    <dt>Delivery Charges</dt>
                    <dd className="text-[#35251F]">
                      {order.deliveryFee === 0
                        ? "Complimentary"
                        : formatPrice(order.deliveryFee)}
                    </dd>
                  </div>
                  <div className="flex items-baseline justify-between border-t border-[#E5D8C8] pt-3">
                    <dt className="font-serif text-base text-[#35251F]">
                      Grand Total
                    </dt>
                    <dd className="font-serif text-xl font-semibold text-[#4A3027]">
                      {formatPrice(order.total)}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
