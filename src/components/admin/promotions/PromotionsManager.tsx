"use client";

import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  Edit2,
  Percent,
  Plus,
  Tag,
  Trash2,
  X,
} from "lucide-react";
import {
  AdminPromotion,
  INITIAL_ADMIN_PROMOTIONS,
} from "@/data/admin/modules";
import { cn, formatPrice } from "@/lib/format";
import { useToast } from "@/context/ToastContext";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { AdminKpiCard } from "@/components/admin/ui/AdminKpiCard";
import { ConfirmDialog } from "@/components/admin/ui/ConfirmDialog";

export function PromotionsManager() {
  const { showToast } = useToast();
  const [promotions, setPromotions] = useState<AdminPromotion[]>(
    INITIAL_ADMIN_PROMOTIONS
  );
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminPromotion | null>(null);

  const [form, setForm] = useState({
    code: "",
    title: "",
    type: "percentage" as "percentage" | "fixed",
    value: "15",
    minOrder: "30",
    usageLimit: "100",
    startDate: "2026-11-27",
    expiryDate: "2026-12-31",
    active: true,
  });

  const stats = useMemo(() => {
    const active = promotions.filter((p) => p.active).length;
    const redemptions = promotions.reduce((s, p) => s + p.usageCount, 0);
    const expired = promotions.filter((p) => !p.active).length;
    return { active, redemptions, expired };
  }, [promotions]);

  const openAdd = () => {
    setEditingId(null);
    setForm({
      code: "",
      title: "",
      type: "percentage",
      value: "15",
      minOrder: "30",
      usageLimit: "100",
      startDate: "2026-11-27",
      expiryDate: "2026-12-31",
      active: true,
    });
    setModalOpen(true);
  };

  const openEdit = (promo: AdminPromotion) => {
    setEditingId(promo.id);
    setForm({
      code: promo.code,
      title: promo.title,
      type: promo.type,
      value: String(promo.value),
      minOrder: String(promo.minOrder),
      usageLimit: String(promo.usageLimit),
      startDate: promo.startDate,
      expiryDate: promo.expiryDate,
      active: promo.active,
    });
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.code.trim() || !form.title.trim()) return;

    const payload: AdminPromotion = {
      id: editingId ?? `promo-${Date.now()}`,
      code: form.code.trim().toUpperCase(),
      title: form.title.trim(),
      type: form.type,
      value: Number(form.value) || 0,
      minOrder: Number(form.minOrder) || 0,
      usageLimit: Number(form.usageLimit) || 100,
      usageCount:
        editingId
          ? (promotions.find((p) => p.id === editingId)?.usageCount ?? 0)
          : 0,
      startDate: form.startDate,
      expiryDate: form.expiryDate,
      active: form.active,
    };

    if (editingId) {
      setPromotions((prev) =>
        prev.map((p) => (p.id === editingId ? payload : p))
      );
      showToast({
        title: "Promotion updated",
        description: payload.code,
        variant: "success",
      });
    } else {
      setPromotions((prev) => [payload, ...prev]);
      showToast({
        title: "Promotion created",
        description: payload.code,
        variant: "success",
      });
    }
    setModalOpen(false);
  };

  const toggleActive = (id: string) => {
    setPromotions((prev) =>
      prev.map((p) => (p.id === id ? { ...p, active: !p.active } : p))
    );
    showToast({ title: "Promotion status updated", variant: "info" });
  };

  return (
    <AdminLayout>
      <div className="mx-auto max-w-[1400px] space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="font-serif text-3xl text-[#35251F] sm:text-4xl">
              Promotions &amp; Offers
            </h1>
            <p className="mt-1 text-sm text-[#85776E]">
              Create discount codes, percentage or fixed offers, minimum order
              rules, and usage limits.
            </p>
          </div>
          <button
            type="button"
            onClick={openAdd}
            className="inline-flex items-center gap-2 self-start rounded-full bg-[#4A3027] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#F8F3EA] hover:bg-[#C7855A] sm:self-auto cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Create Promotion
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <AdminKpiCard
            label="Active Promotions"
            value={stats.active}
            icon={<Tag className="h-4 w-4 text-[#2E7D4F]" />}
            tone="sage"
          />
          <AdminKpiCard
            label="Total Redemptions"
            value={stats.redemptions}
            icon={<Percent className="h-4 w-4 text-[#C7855A]" />}
            tone="peach"
          />
          <AdminKpiCard
            label="Expired / Paused"
            value={stats.expired}
            icon={<CheckCircle2 className="h-4 w-4 text-[#85776E]" />}
            tone="amber"
          />
        </div>

        <div className="overflow-x-auto rounded-2xl border border-[#E5D8C8] bg-[#FFFCF7] shadow-xs">
          <table className="w-full min-w-[780px] text-left text-xs">
            <thead>
              <tr className="border-b border-[#E5D8C8] bg-[#F8F3EA]/70 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#85776E]">
                <th className="px-5 py-3.5">Code</th>
                <th className="px-4 py-3.5">Campaign</th>
                <th className="px-4 py-3.5">Discount</th>
                <th className="px-4 py-3.5">Min Order</th>
                <th className="px-4 py-3.5">Usage</th>
                <th className="px-4 py-3.5">Validity</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFE5D8]">
              {promotions.map((promo) => (
                <tr key={promo.id} className="hover:bg-[#F8F3EA]/55">
                  <td className="px-5 py-4 font-mono text-xs font-bold text-[#C7855A]">
                    {promo.code}
                  </td>
                  <td className="px-4 py-4 font-serif text-sm font-semibold text-[#35251F]">
                    {promo.title}
                  </td>
                  <td className="px-4 py-4 font-semibold text-[#35251F]">
                    {promo.type === "percentage"
                      ? `${promo.value}% OFF`
                      : `${formatPrice(promo.value)} OFF`}
                  </td>
                  <td className="px-4 py-4 text-[#85776E]">
                    {formatPrice(promo.minOrder)}
                  </td>
                  <td className="px-4 py-4 text-[#85776E]">
                    {promo.usageCount} / {promo.usageLimit}
                  </td>
                  <td className="px-4 py-4 text-[11px] text-[#85776E]">
                    {promo.startDate} → {promo.expiryDate}
                  </td>
                  <td className="px-4 py-4">
                    <button
                      type="button"
                      onClick={() => toggleActive(promo.id)}
                      className={cn(
                        "rounded-full px-3 py-1 text-[11px] font-semibold cursor-pointer",
                        promo.active
                          ? "bg-[#E6F4EA] text-[#1E6B3A]"
                          : "bg-[#EFE5D8] text-[#85776E]"
                      )}
                    >
                      {promo.active ? "Active" : "Expired"}
                    </button>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <div className="inline-flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEdit(promo)}
                        aria-label={`Edit ${promo.code}`}
                        className="rounded-lg border border-[#E5D8C8] bg-[#F8F3EA] p-1.5 text-[#4A3027] hover:border-[#C7855A] cursor-pointer"
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(promo)}
                        aria-label={`Delete ${promo.code}`}
                        className="rounded-lg border border-[#E5D8C8] bg-[#F8F3EA] p-1.5 text-[#b44332] hover:border-[#b44332] cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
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
            className="fixed inset-0 bg-[#29221F]/60 backdrop-blur-[2px]"
          />
          <form
            onSubmit={handleSave}
            className="relative z-10 w-full max-w-lg space-y-4 rounded-2xl border border-[#E5D8C8] bg-[#FFFCF7] p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#E5D8C8] pb-3">
              <h2 className="font-serif text-2xl text-[#35251F]">
                {editingId ? "Edit Promotion" : "Create Promotion"}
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
                  Discount Code *
                </label>
                <input
                  type="text"
                  required
                  placeholder="CROISSANT20"
                  value={form.code}
                  onChange={(e) => setForm({ ...form, code: e.target.value })}
                  className="w-full rounded-xl border border-[#E5D8C8] bg-[#F8F3EA] px-3 py-2 text-sm uppercase"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#35251F]">
                  Campaign Title *
                </label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full rounded-xl border border-[#E5D8C8] bg-[#F8F3EA] px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#35251F]">
                  Discount Type
                </label>
                <select
                  value={form.type}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      type: e.target.value as "percentage" | "fixed",
                    })
                  }
                  className="w-full rounded-xl border border-[#E5D8C8] bg-[#F8F3EA] px-3 py-2 text-sm"
                >
                  <option value="percentage">Percentage (%)</option>
                  <option value="fixed">Fixed ($)</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#35251F]">
                  Value
                </label>
                <input
                  type="number"
                  value={form.value}
                  onChange={(e) => setForm({ ...form, value: e.target.value })}
                  className="w-full rounded-xl border border-[#E5D8C8] bg-[#F8F3EA] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#35251F]">
                  Min Order ($)
                </label>
                <input
                  type="number"
                  value={form.minOrder}
                  onChange={(e) =>
                    setForm({ ...form, minOrder: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#E5D8C8] bg-[#F8F3EA] px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#35251F]">
                  Start Date
                </label>
                <input
                  type="date"
                  value={form.startDate}
                  onChange={(e) =>
                    setForm({ ...form, startDate: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#E5D8C8] bg-[#F8F3EA] px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#35251F]">
                  Expiry Date
                </label>
                <input
                  type="date"
                  value={form.expiryDate}
                  onChange={(e) =>
                    setForm({ ...form, expiryDate: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#E5D8C8] bg-[#F8F3EA] px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#35251F]">
                  Usage Limit
                </label>
                <input
                  type="number"
                  value={form.usageLimit}
                  onChange={(e) =>
                    setForm({ ...form, usageLimit: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#E5D8C8] bg-[#F8F3EA] px-3 py-2 text-sm"
                />
              </div>
            </div>

            <label className="flex cursor-pointer items-center gap-2 text-xs">
              <input
                type="checkbox"
                checked={form.active}
                onChange={(e) => setForm({ ...form, active: e.target.checked })}
                className="accent-[#4A3027]"
              />
              Promotion Active
            </label>

            <button
              type="submit"
              className="w-full rounded-full bg-[#4A3027] py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#F8F3EA] hover:bg-[#C7855A] cursor-pointer"
            >
              {editingId ? "Save Promotion" : "Create Promotion"}
            </button>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Promotion?"
        description={`Remove discount code "${deleteTarget?.code}"?`}
        confirmLabel="Delete"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            setPromotions((prev) =>
              prev.filter((p) => p.id !== deleteTarget.id)
            );
            showToast({
              title: "Promotion removed",
              description: deleteTarget.code,
              variant: "info",
            });
            setDeleteTarget(null);
          }
        }}
      />
    </AdminLayout>
  );
}
