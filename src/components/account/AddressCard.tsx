"use client";

import React from "react";
import { Briefcase, Edit2, Home, MapPin, Trash2 } from "lucide-react";
import { CustomerAddress } from "@/types/panels";
import { cn } from "@/lib/format";

interface AddressCardProps {
  address: CustomerAddress;
  onEdit: (address: CustomerAddress) => void;
  onDelete: (address: CustomerAddress) => void;
  onSetDefault: (id: string) => void;
}

export function AddressCard({
  address,
  onEdit,
  onDelete,
  onSetDefault,
}: AddressCardProps) {
  return (
    <article
      className={cn(
        "rounded-2xl border p-5 transition-colors",
        address.isDefault
          ? "border-[#c7855a] bg-[#efe5d8]/55"
          : "border-[#dfd2c1] bg-[#fcf9f3]"
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#f8f3ea] text-[#c7855a]">
            {address.label === "Home" ? (
              <Home className="h-4 w-4" />
            ) : address.label === "Work" ? (
              <Briefcase className="h-4 w-4" />
            ) : (
              <MapPin className="h-4 w-4" />
            )}
          </span>
          <div>
            <h3 className="font-serif text-lg text-[#29221f]">
              {address.label}
            </h3>
          </div>
          {address.isDefault && (
            <span className="rounded-full bg-[#4a3027] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#f8f3ea]">
              Default
            </span>
          )}
        </div>

        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => onEdit(address)}
            aria-label={`Edit ${address.label} address`}
            className="rounded-lg border border-[#dfd2c1] bg-[#f8f3ea] p-1.5 text-[#4a3027] hover:border-[#c7855a] cursor-pointer"
          >
            <Edit2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(address)}
            aria-label={`Delete ${address.label} address`}
            className="rounded-lg border border-[#dfd2c1] bg-[#f8f3ea] p-1.5 text-[#b44332] hover:border-[#b44332] cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <p className="mt-3 text-sm text-[#29221f]">
        {address.street}
        {address.apartment ? `, ${address.apartment}` : ""}
      </p>
      <p className="text-xs text-[#6b5850]">
        {address.city}, NY {address.postalCode}
      </p>

      {!address.isDefault && (
        <button
          type="button"
          onClick={() => onSetDefault(address.id)}
          className="mt-4 text-xs font-semibold text-[#c7855a] underline underline-offset-4 hover:text-[#4a3027] cursor-pointer"
        >
          Set as Default Address
        </button>
      )}
    </article>
  );
}
