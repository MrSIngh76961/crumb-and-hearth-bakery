"use client";

import React, { useState } from "react";
import { Plus, X } from "lucide-react";
import { useBakeryStore } from "@/context/BakeryStoreContext";
import { CustomerAddress } from "@/types/panels";
import { AccountLayout } from "@/components/account/AccountLayout";
import { AddressCard } from "@/components/account/AddressCard";
import { ConfirmDialog } from "@/components/admin/ui/ConfirmDialog";

export default function AccountAddressesPage() {
  const {
    addresses,
    addAddress,
    updateAddress,
    deleteAddress,
    setDefaultAddress,
  } = useBakeryStore();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CustomerAddress | null>(
    null
  );
  const [form, setForm] = useState({
    label: "Home" as "Home" | "Work" | "Other",
    street: "",
    apartment: "",
    city: "New York",
    postalCode: "",
    isDefault: false,
  });

  const openAdd = () => {
    setEditingId(null);
    setForm({
      label: "Home",
      street: "",
      apartment: "",
      city: "New York",
      postalCode: "",
      isDefault: addresses.length === 0,
    });
    setModalOpen(true);
  };

  const openEdit = (addr: CustomerAddress) => {
    setEditingId(addr.id);
    setForm({
      label: addr.label,
      street: addr.street,
      apartment: addr.apartment ?? "",
      city: addr.city,
      postalCode: addr.postalCode,
      isDefault: addr.isDefault,
    });
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.street.trim() || !form.postalCode.trim()) return;
    if (editingId) {
      updateAddress(editingId, form);
    } else {
      addAddress(form);
    }
    setModalOpen(false);
  };

  return (
    <AccountLayout
      title="Saved Addresses"
      subtitle="Manage your Home and Work delivery locations for faster checkout."
    >
      <div className="space-y-6">
        <div className="flex justify-end">
          <button
            type="button"
            onClick={openAdd}
            className="inline-flex items-center gap-2 rounded-full bg-[#4a3027] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#f8f3ea] hover:bg-[#c7855a] cursor-pointer"
          >
            <Plus className="h-4 w-4" /> Add New Address
          </button>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {addresses.map((addr) => (
            <AddressCard
              key={addr.id}
              address={addr}
              onEdit={openEdit}
              onDelete={setDeleteTarget}
              onSetDefault={setDefaultAddress}
            />
          ))}
        </div>
      </div>

      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <div
            onClick={() => setModalOpen(false)}
            className="fixed inset-0 bg-[#29221f]/60 backdrop-blur-[2px]"
          />
          <form
            onSubmit={handleSave}
            className="relative z-10 w-full max-w-md space-y-4 rounded-2xl border border-[#dfd2c1] bg-[#fcf9f3] p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#dfd2c1] pb-3">
              <h2 className="font-serif text-2xl text-[#29221f]">
                {editingId ? "Edit Address" : "Add Address"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="p-1 text-[#6b5850] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#29221f]">
                Address Label
              </label>
              <select
                value={form.label}
                onChange={(e) =>
                  setForm({
                    ...form,
                    label: e.target.value as "Home" | "Work" | "Other",
                  })
                }
                className="w-full rounded-xl border border-[#dfd2c1] bg-[#f8f3ea] px-3 py-2 text-sm"
              >
                <option value="Home">Home</option>
                <option value="Work">Work</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#29221f]">
                Street Address *
              </label>
              <input
                type="text"
                required
                value={form.street}
                onChange={(e) => setForm({ ...form, street: e.target.value })}
                className="w-full rounded-xl border border-[#dfd2c1] bg-[#f8f3ea] px-3 py-2 text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#29221f]">
                  Apt / Suite
                </label>
                <input
                  type="text"
                  value={form.apartment}
                  onChange={(e) =>
                    setForm({ ...form, apartment: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#dfd2c1] bg-[#f8f3ea] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#29221f]">
                  Postal Code *
                </label>
                <input
                  type="text"
                  required
                  value={form.postalCode}
                  onChange={(e) =>
                    setForm({ ...form, postalCode: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#dfd2c1] bg-[#f8f3ea] px-3 py-2 text-sm"
                />
              </div>
            </div>

            <label className="flex cursor-pointer items-center gap-2 text-xs text-[#29221f]">
              <input
                type="checkbox"
                checked={form.isDefault}
                onChange={(e) =>
                  setForm({ ...form, isDefault: e.target.checked })
                }
                className="accent-[#4a3027]"
              />
              Set as default delivery address
            </label>

            <button
              type="submit"
              className="w-full rounded-full bg-[#4a3027] py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#f8f3ea] hover:bg-[#c7855a] cursor-pointer"
            >
              Save Address
            </button>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Address?"
        description={`Remove your ${deleteTarget?.label} address (${deleteTarget?.street})?`}
        confirmLabel="Delete"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            deleteAddress(deleteTarget.id);
            setDeleteTarget(null);
          }
        }}
      />
    </AccountLayout>
  );
}
