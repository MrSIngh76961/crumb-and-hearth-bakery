"use client";

import React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  Clock,
  MapPin,
  Phone,
  ShoppingBag,
  Truck,
  User,
} from "lucide-react";
import { SharedOrder, SharedOrderStatus, StaffRole } from "@/types/panels";
import { MOCK_STAFF_MEMBERS } from "@/data/shared/staff";
import { useBakeryStore } from "@/context/BakeryStoreContext";
import { OrderStatusBadge } from "./OrderStatusBadge";

const WORKFLOW_ACTIONS: Array<{
  label: string;
  status: SharedOrderStatus;
  style: string;
  roles: StaffRole[];
}> = [
  {
    label: "Accept Order",
    status: "Accepted",
    style: "bg-[#231B18] text-white hover:bg-[#4A3027]",
    roles: ["Kitchen Manager", "Baker"],
  },
  {
    label: "Start Preparing",
    status: "Preparing",
    style: "bg-[#C7855A] text-white hover:bg-[#b57348]",
    roles: ["Kitchen Manager", "Baker"],
  },
  {
    label: "Mark Ready",
    status: "Ready",
    style: "bg-emerald-700 text-white hover:bg-emerald-800",
    roles: ["Kitchen Manager", "Baker"],
  },
  {
    label: "Out for Delivery",
    status: "Out for Delivery",
    style: "bg-indigo-700 text-white hover:bg-indigo-800",
    roles: ["Kitchen Manager", "Delivery Coordinator"],
  },
  {
    label: "Complete Order",
    status: "Completed",
    style: "bg-stone-800 text-white hover:bg-stone-900",
    roles: ["Kitchen Manager", "Counter Staff", "Delivery Coordinator"],
  },
];

export function StaffOrderDetails({
  order,
  onUpdateStatus,
}: {
  order: SharedOrder;
  onUpdateStatus: (orderId: string, status: SharedOrderStatus) => void;
}) {
  const { staffMember } = useBakeryStore();
  const activeRole = (staffMember ?? MOCK_STAFF_MEMBERS[0]).role;
  const backHref =
    activeRole === "Kitchen Manager" || activeRole === "Baker"
      ? "/staff/kitchen"
      : "/staff/dashboard";
  const allowedActions = WORKFLOW_ACTIONS.filter((act) =>
    act.roles.includes(activeRole)
  );

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          href={backHref}
          className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#4A3027] hover:text-[#C7855A]"
        >
          <ArrowLeft className="h-4 w-4" />{" "}
          {backHref === "/staff/kitchen"
            ? "Back to Kitchen Queue"
            : "Back to Staff Dashboard"}
        </Link>
        <OrderStatusBadge status={order.status} />
      </div>

      {/* Header Card (NO payment/financial data exposed to kitchen staff) */}
      <div className="rounded-2xl border border-[#DCD4C8] bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#EFE5D8] pb-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#C7855A]">
              Operational Ticket
            </p>
            <h1 className="mt-1 font-serif text-3xl text-[#231B18]">
              Order #{order.orderNumber}
            </h1>
          </div>

          <span className="inline-flex items-center gap-2 rounded-xl border border-[#DCD4C8] bg-[#F4F1EA] px-4 py-2 text-xs font-bold text-[#231B18]">
            {order.orderType === "Pickup" ? (
              <ShoppingBag className="h-4 w-4 text-[#C7855A]" />
            ) : (
              <Truck className="h-4 w-4 text-[#C7855A]" />
            )}
            {order.orderType}
          </span>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-5 text-xs sm:grid-cols-2">
          <div className="space-y-2">
            <p className="flex items-center gap-2 font-semibold text-[#231B18]">
              <User className="h-4 w-4 text-[#C7855A]" />
              {order.customerName}
            </p>
            <p className="flex items-center gap-2 text-[#6E6259]">
              <Phone className="h-4 w-4 text-[#C7855A]" />
              {order.customerPhone}
            </p>
            <p className="flex items-start gap-2 text-[#231B18]">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#C7855A]" />
              {order.orderType === "Pickup"
                ? order.pickupLocation
                : order.deliveryAddress}
            </p>
          </div>

          <div className="space-y-2 rounded-xl bg-[#F4F1EA] p-4">
            <p className="flex items-center gap-2 font-semibold text-[#231B18]">
              <Clock className="h-4 w-4 text-[#C7855A]" />
              Received: {order.receivedTime}
            </p>
            <p className="text-[#4A3027]">
              Required Completion: <strong>{order.requiredTime}</strong>
            </p>
            <p className="text-[#6E6259]">Date: {order.scheduledDate}</p>
          </div>
        </div>
      </div>

      {/* Items & Preparation Notes */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
        <div className="rounded-2xl border border-[#DCD4C8] bg-white p-6 md:col-span-7">
          <h2 className="font-serif text-xl text-[#231B18]">
            Preparation Items
          </h2>
          <ul className="mt-4 divide-y divide-[#EFE5D8]">
            {order.items.map((item) => (
              <li
                key={item.productId}
                className="flex items-center justify-between py-3 text-sm"
              >
                <span className="font-semibold text-[#231B18]">
                  {item.name}
                </span>
                <span className="rounded-lg bg-[#231B18] px-3 py-1 text-xs font-bold text-white">
                  × {item.quantity}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-4 md:col-span-5">
          <div className="rounded-2xl border border-amber-300 bg-amber-50 p-5">
            <p className="text-xs font-bold uppercase tracking-wider text-amber-900">
              Special Preparation Instructions
            </p>
            <p className="mt-2 text-sm text-amber-950">
              {order.specialInstructions || "Standard bakery preparation."}
            </p>
          </div>

          <div className="rounded-2xl border border-red-200 bg-red-50 p-5">
            <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-red-900">
              <AlertTriangle className="h-4 w-4" /> Allergy Notes
            </p>
            <p className="mt-2 text-sm font-medium text-red-950">
              {order.allergyNotes || "No allergy alerts specified."}
            </p>
          </div>
        </div>
      </div>

      {/* Status Action Bar */}
      <div className="rounded-2xl border border-[#DCD4C8] bg-white p-6">
        <p className="mb-3 text-xs font-bold uppercase tracking-wider text-[#6E6259]">
          Update Operational Status
        </p>
        <div className="flex flex-wrap gap-3">
          {allowedActions.map((act) => (
            <button
              key={act.status}
              type="button"
              disabled={order.status === act.status}
              onClick={() => onUpdateStatus(order.id, act.status)}
              className={`rounded-xl px-5 py-3 text-xs font-bold uppercase tracking-wider transition-opacity disabled:opacity-40 cursor-pointer ${act.style}`}
            >
              {act.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
