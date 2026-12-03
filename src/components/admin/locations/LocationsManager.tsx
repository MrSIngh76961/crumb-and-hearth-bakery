"use client";

import React, { useState } from "react";
import Image from "next/image";
import {
  Clock,
  Edit2,
  Mail,
  MapPin,
  Phone,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import {
  AdminLocationRecord,
  INITIAL_ADMIN_LOCATIONS,
} from "@/data/admin/modules";
import { cn } from "@/lib/format";
import { useToast } from "@/context/ToastContext";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { ConfirmDialog } from "@/components/admin/ui/ConfirmDialog";

const DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

export function LocationsManager() {
  const { showToast } = useToast();
  const [locations, setLocations] = useState<AdminLocationRecord[]>(
    INITIAL_ADMIN_LOCATIONS
  );
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<AdminLocationRecord>({
    id: "",
    name: "",
    subtitle: "",
    address: "",
    phone: "",
    email: "",
    image:
      "https://images.unsplash.com/photo-1517433670267-08bbd4be890f?auto=format&fit=crop&w=1200&q=85",
    active: true,
    openingHours: Object.fromEntries(DAYS.map((d) => [d, "7:30 AM – 6:30 PM"])),
  });
  const [deleteTarget, setDeleteTarget] =
    useState<AdminLocationRecord | null>(null);

  const openAdd = () => {
    setEditingId(null);
    setForm({
      id: "",
      name: "",
      subtitle: "Neighborhood Bakehouse",
      address: "",
      phone: "+1 (212) 555-0100",
      email: "hello@crumbandhearth.com",
      image:
        "https://images.unsplash.com/photo-1517433670267-08bbd4be890f?auto=format&fit=crop&w=1200&q=85",
      active: true,
      openingHours: Object.fromEntries(
        DAYS.map((d) => [d, "7:30 AM – 6:30 PM"])
      ),
    });
    setModalOpen(true);
  };

  const openEdit = (loc: AdminLocationRecord) => {
    setEditingId(loc.id);
    setForm({ ...loc, openingHours: { ...loc.openingHours } });
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.address.trim()) return;

    if (editingId) {
      setLocations((prev) =>
        prev.map((l) => (l.id === editingId ? { ...form, id: editingId } : l))
      );
      showToast({
        title: "Location updated",
        description: form.name,
        variant: "success",
      });
    } else {
      const created: AdminLocationRecord = {
        ...form,
        id: `loc-${Date.now()}`,
      };
      setLocations((prev) => [...prev, created]);
      showToast({
        title: "Location added",
        description: created.name,
        variant: "success",
      });
    }
    setModalOpen(false);
  };

  const toggleActive = (id: string) => {
    setLocations((prev) =>
      prev.map((l) => (l.id === id ? { ...l, active: !l.active } : l))
    );
    showToast({ title: "Location status updated", variant: "info" });
  };

  return (
    <AdminLayout>
      <div className="mx-auto max-w-[1400px] space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="font-serif text-3xl text-[#35251F] sm:text-4xl">
              Bakehouse Locations
            </h1>
            <p className="mt-1 text-sm text-[#85776E]">
              Manage storefront addresses, daily opening hours, contact details,
              and active status.
            </p>
          </div>

          <button
            type="button"
            onClick={openAdd}
            className="inline-flex items-center gap-2 self-start rounded-full bg-[#4A3027] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#F8F3EA] hover:bg-[#C7855A] sm:self-auto cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Add Location
          </button>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {locations.map((loc) => (
            <article
              key={loc.id}
              className="overflow-hidden rounded-2xl border border-[#E5D8C8] bg-[#FFFCF7] shadow-[0_6px_24px_rgba(53,32,24,0.04)]"
            >
              <div className="relative aspect-[16/8] w-full bg-[#EFE5D8]">
                <Image
                  src={loc.image}
                  alt={loc.name}
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
                <button
                  type="button"
                  onClick={() => toggleActive(loc.id)}
                  className={cn(
                    "absolute right-4 top-4 rounded-full px-3.5 py-1 text-[11px] font-semibold shadow-sm cursor-pointer",
                    loc.active
                      ? "bg-[#E6F4EA] text-[#1E6B3A]"
                      : "bg-[#29221F]/80 text-[#F8F3EA]"
                  )}
                >
                  {loc.active ? "Active" : "Inactive"}
                </button>
              </div>

              <div className="space-y-4 p-6">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-serif text-2xl text-[#35251F]">
                      {loc.name}
                    </h2>
                    <p className="text-xs font-medium text-[#C7855A]">
                      {loc.subtitle}
                    </p>
                  </div>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEdit(loc)}
                      aria-label={`Edit ${loc.name}`}
                      className="rounded-lg border border-[#E5D8C8] bg-[#F8F3EA] p-2 text-[#4A3027] hover:border-[#C7855A] cursor-pointer"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(loc)}
                      aria-label={`Delete ${loc.name}`}
                      className="rounded-lg border border-[#E5D8C8] bg-[#F8F3EA] p-2 text-[#b44332] hover:border-[#b44332] cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5 text-xs text-[#85776E]">
                  <p className="flex items-center gap-2 text-[#35251F]">
                    <MapPin className="h-3.5 w-3.5 text-[#C7855A]" />
                    {loc.address}
                  </p>
                  <p className="flex items-center gap-2">
                    <Phone className="h-3.5 w-3.5 text-[#C7855A]" />
                    {loc.phone}
                  </p>
                  <p className="flex items-center gap-2">
                    <Mail className="h-3.5 w-3.5 text-[#C7855A]" />
                    {loc.email}
                  </p>
                </div>

                {/* Opening Hours */}
                <div className="rounded-xl border border-[#E5D8C8] bg-[#F8F3EA]/70 p-4">
                  <p className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#4A3027]">
                    <Clock className="h-3.5 w-3.5 text-[#C7855A]" />
                    Opening Hours
                  </p>
                  <div className="grid grid-cols-1 gap-1.5 text-xs sm:grid-cols-2">
                    {DAYS.map((day) => (
                      <div key={day} className="flex justify-between gap-2">
                        <span className="font-medium text-[#35251F]">
                          {day}
                        </span>
                        <span className="text-[#85776E]">
                          {loc.openingHours[day] ?? "Closed"}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Map Preview Placeholder */}
                <div className="flex h-28 items-center justify-center rounded-xl border border-dashed border-[#C7855A]/50 bg-[#F8F3EA] text-xs text-[#85776E]">
                  <MapPin className="mr-2 h-4 w-4 text-[#C7855A]" />
                  Map Preview · {loc.address}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Add / Edit Location Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <div
            onClick={() => setModalOpen(false)}
            className="fixed inset-0 bg-[#29221F]/60 backdrop-blur-[2px]"
          />
          <form
            onSubmit={handleSave}
            className="relative z-10 max-h-[90vh] w-full max-w-xl space-y-4 overflow-y-auto rounded-2xl border border-[#E5D8C8] bg-[#FFFCF7] p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#E5D8C8] pb-3">
              <h2 className="font-serif text-2xl text-[#35251F]">
                {editingId ? "Edit Location" : "Add Location"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="p-1 text-[#85776E] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#35251F]">
                  Location Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full rounded-xl border border-[#E5D8C8] bg-[#F8F3EA] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#35251F]">
                  Subtitle
                </label>
                <input
                  type="text"
                  value={form.subtitle}
                  onChange={(e) =>
                    setForm({ ...form, subtitle: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#E5D8C8] bg-[#F8F3EA] px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#35251F]">
                Full Address *
              </label>
              <input
                type="text"
                required
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className="w-full rounded-xl border border-[#E5D8C8] bg-[#F8F3EA] px-3 py-2 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#35251F]">
                  Phone
                </label>
                <input
                  type="text"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full rounded-xl border border-[#E5D8C8] bg-[#F8F3EA] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#35251F]">
                  Email
                </label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full rounded-xl border border-[#E5D8C8] bg-[#F8F3EA] px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <p className="mb-2 text-xs font-semibold text-[#35251F]">
                Daily Opening Hours
              </p>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {DAYS.map((day) => (
                  <div key={day} className="flex items-center gap-2">
                    <span className="w-20 text-xs text-[#85776E]">{day}</span>
                    <input
                      type="text"
                      value={form.openingHours[day] ?? ""}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          openingHours: {
                            ...form.openingHours,
                            [day]: e.target.value,
                          },
                        })
                      }
                      className="flex-1 rounded-lg border border-[#E5D8C8] bg-[#F8F3EA] px-2.5 py-1.5 text-xs"
                    />
                  </div>
                ))}
              </div>
            </div>

            <button
              type="submit"
              className="w-full rounded-full bg-[#4A3027] py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#F8F3EA] hover:bg-[#C7855A] cursor-pointer"
            >
              {editingId ? "Save Location" : "Create Location"}
            </button>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Remove Location?"
        description={`Are you sure you want to remove "${deleteTarget?.name}"?`}
        confirmLabel="Remove"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            setLocations((prev) =>
              prev.filter((l) => l.id !== deleteTarget.id)
            );
            showToast({
              title: "Location removed",
              description: deleteTarget.name,
              variant: "info",
            });
            setDeleteTarget(null);
          }
        }}
      />
    </AdminLayout>
  );
}
