"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Edit2, FolderTree, Plus, Trash2, X } from "lucide-react";
import {
  AdminCategoryRecord,
  INITIAL_ADMIN_CATEGORIES,
} from "@/data/admin/modules";
import { cn } from "@/lib/format";
import { useToast } from "@/context/ToastContext";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { ConfirmDialog } from "@/components/admin/ui/ConfirmDialog";

export function CategoriesManager() {
  const { showToast } = useToast();
  const [categories, setCategories] = useState<AdminCategoryRecord[]>(
    INITIAL_ADMIN_CATEGORIES
  );
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: "",
    description: "",
    image:
      "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=600&q=80",
    active: true,
  });
  const [deleteTarget, setDeleteTarget] =
    useState<AdminCategoryRecord | null>(null);

  const openAdd = () => {
    setEditingId(null);
    setForm({
      name: "",
      description: "",
      image:
        "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=600&q=80",
      active: true,
    });
    setModalOpen(true);
  };

  const openEdit = (cat: AdminCategoryRecord) => {
    setEditingId(cat.id);
    setForm({
      name: cat.name,
      description: cat.description,
      image: cat.image,
      active: cat.active,
    });
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;

    if (editingId) {
      setCategories((prev) =>
        prev.map((c) =>
          c.id === editingId
            ? {
                ...c,
                name: form.name.trim(),
                description: form.description.trim(),
                image: form.image.trim(),
                active: form.active,
              }
            : c
        )
      );
      showToast({
        title: "Category updated",
        description: form.name.trim(),
        variant: "success",
      });
    } else {
      const created: AdminCategoryRecord = {
        id: `cat-${Date.now()}`,
        name: form.name.trim(),
        description:
          form.description.trim() || "Artisan bakery collection.",
        image: form.image.trim(),
        active: form.active,
        productCount: 0,
      };
      setCategories((prev) => [...prev, created]);
      showToast({
        title: "Category added",
        description: created.name,
        variant: "success",
      });
    }
    setModalOpen(false);
  };

  const toggleStatus = (id: string) => {
    setCategories((prev) =>
      prev.map((c) => (c.id === id ? { ...c, active: !c.active } : c))
    );
    showToast({ title: "Category status updated", variant: "info" });
  };

  return (
    <AdminLayout>
      <div className="mx-auto max-w-[1400px] space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="font-serif text-3xl text-[#35251F] sm:text-4xl">
              Categories Management
            </h1>
            <p className="mt-1 text-sm text-[#85776E]">
              Organize breads, pastries, cakes, cookies, desserts, and
              beverages.
            </p>
          </div>
          <button
            type="button"
            onClick={openAdd}
            className="inline-flex items-center gap-2 self-start rounded-full bg-[#4A3027] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#F8F3EA] hover:bg-[#C7855A] sm:self-auto cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Add Category
          </button>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => (
            <article
              key={cat.id}
              className="overflow-hidden rounded-2xl border border-[#E5D8C8] bg-[#FFFCF7] shadow-[0_6px_22px_rgba(53,32,24,0.04)]"
            >
              <div className="relative aspect-[16/9] w-full bg-[#EFE5D8]">
                <Image
                  src={cat.image}
                  alt={cat.name}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover"
                />
                <button
                  type="button"
                  onClick={() => toggleStatus(cat.id)}
                  className={cn(
                    "absolute right-3 top-3 rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-wider shadow-sm cursor-pointer",
                    cat.active
                      ? "bg-[#E6F4EA] text-[#1E6B3A]"
                      : "bg-[#29221F]/80 text-[#F8F3EA]"
                  )}
                >
                  {cat.active ? "Active" : "Inactive"}
                </button>
              </div>

              <div className="p-5">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-serif text-xl text-[#35251F]">
                    {cat.name}
                  </h2>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#F8F3EA] px-2.5 py-1 text-[11px] font-semibold text-[#C7855A]">
                    <FolderTree className="h-3 w-3" />
                    {cat.productCount} items
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[#85776E]">
                  {cat.description}
                </p>

                <div className="mt-5 flex items-center justify-end gap-2 border-t border-[#EFE5D8] pt-4">
                  <button
                    type="button"
                    onClick={() => openEdit(cat)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#E5D8C8] bg-[#F8F3EA] px-3.5 py-1.5 text-xs font-semibold text-[#4A3027] hover:border-[#C7855A] cursor-pointer"
                  >
                    <Edit2 className="h-3 w-3" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(cat)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#E5D8C8] bg-[#F8F3EA] px-3.5 py-1.5 text-xs font-semibold text-[#b44332] hover:border-[#b44332] cursor-pointer"
                  >
                    <Trash2 className="h-3 w-3" /> Delete
                  </button>
                </div>
              </div>
            </article>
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
            className="fixed inset-0 bg-[#29221F]/60 backdrop-blur-[2px]"
          />
          <form
            onSubmit={handleSave}
            className="relative z-10 w-full max-w-md space-y-4 rounded-2xl border border-[#E5D8C8] bg-[#FFFCF7] p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#E5D8C8] pb-3">
              <h2 className="font-serif text-2xl text-[#35251F]">
                {editingId ? "Edit Category" : "Add Category"}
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

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#35251F]">
                Category Name *
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full rounded-xl border border-[#E5D8C8] bg-[#F8F3EA] px-3.5 py-2 text-sm focus:border-[#C7855A] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#35251F]">
                Description
              </label>
              <textarea
                rows={2}
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                className="w-full rounded-xl border border-[#E5D8C8] bg-[#F8F3EA] px-3.5 py-2 text-sm focus:border-[#C7855A] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#35251F]">
                Image URL
              </label>
              <input
                type="url"
                value={form.image}
                onChange={(e) => setForm({ ...form, image: e.target.value })}
                className="w-full rounded-xl border border-[#E5D8C8] bg-[#F8F3EA] px-3.5 py-2 text-sm focus:border-[#C7855A] focus:outline-none"
              />
            </div>

            <label className="flex cursor-pointer items-center gap-2 text-xs">
              <input
                type="checkbox"
                checked={form.active}
                onChange={(e) => setForm({ ...form, active: e.target.checked })}
                className="accent-[#4A3027]"
              />
              Active on Storefront Menu
            </label>

            <button
              type="submit"
              className="w-full rounded-full bg-[#4A3027] py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#F8F3EA] hover:bg-[#C7855A] cursor-pointer"
            >
              {editingId ? "Save Category" : "Create Category"}
            </button>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Category?"
        description={`Remove "${deleteTarget?.name}" from the category list?`}
        confirmLabel="Delete"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            setCategories((prev) =>
              prev.filter((c) => c.id !== deleteTarget.id)
            );
            showToast({
              title: "Category deleted",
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
