"use client";

import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import {
  AlertTriangle,
  Award,
  Croissant,
  Edit2,
  PackageCheck,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { PRODUCT_CATEGORIES } from "@/data/products";
import {
  AdminProductItem,
  INITIAL_ADMIN_PRODUCTS,
} from "@/data/admin/modules";
import { ProductCategory } from "@/types/bakery";
import { cn, formatPrice } from "@/lib/format";
import { useToast } from "@/context/ToastContext";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { AdminKpiCard } from "@/components/admin/ui/AdminKpiCard";
import { AdminPagination } from "@/components/admin/ui/AdminPagination";
import { AdminEmptyState } from "@/components/admin/ui/AdminEmptyState";
import { ConfirmDialog } from "@/components/admin/ui/ConfirmDialog";

const PAGE_SIZE = 8;

const EMPTY_FORM = {
  sku: "",
  name: "",
  category: "Artisan Breads" as ProductCategory,
  description: "",
  price: "12.00",
  salePrice: "",
  image:
    "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=80",
  stock: "20",
  available: true,
  bestseller: false,
  featured: false,
};

export function ProductsManager() {
  const { showToast } = useToast();
  const [products, setProducts] = useState<AdminProductItem[]>(
    INITIAL_ADMIN_PRODUCTS
  );
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<ProductCategory | "All">(
    "All"
  );
  const [availabilityFilter, setAvailabilityFilter] = useState<
    "All" | "Available" | "Unavailable"
  >("All");
  const [currentPage, setCurrentPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [deleteTarget, setDeleteTarget] = useState<AdminProductItem | null>(
    null
  );
  const [categoryIdByName, setCategoryIdByName] = useState<Record<string, string>>({});
  const [uploadingImage, setUploadingImage] = useState(false);

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const [prodRes, catRes] = await Promise.all([
          fetch("/api/v1/admin/products", { cache: "no-store" }),
          fetch("/api/v1/admin/categories", { cache: "no-store" }),
        ]);
        if (!active) return;
        if (catRes.ok) {
          const catData = await catRes.json();
          const map: Record<string, string> = {};
          for (const c of catData.categories || []) {
            map[c.name] = c.id;
          }
          setCategoryIdByName(map);
        }
        if (prodRes.ok) {
          const prodData = await prodRes.json();
          const mapped: AdminProductItem[] = (prodData.products || [])
            .filter((p: { isActive: boolean }) => p.isActive)
            .map(
              (p: {
                id: string;
                sku: string;
                name: string;
                description: string;
                basePriceMinor: number;
                imageUrl: string;
                isBestseller: boolean;
                isFeatured: boolean;
                isActive: boolean;
                category?: { name?: string };
                locationProducts?: Array<{ stockQuantity: number }>;
              }) => ({
                id: p.id,
                sku: p.sku,
                name: p.name,
                category: (p.category?.name || "Artisan Breads") as ProductCategory,
                description: p.description,
                price: p.basePriceMinor / 100,
                image: p.imageUrl,
                stock:
                  p.locationProducts?.reduce(
                    (sum, lp) => sum + lp.stockQuantity,
                    0
                  ) ?? 0,
                available: p.isActive,
                bestseller: p.isBestseller,
                featured: p.isFeatured,
              })
            );
          if (mapped.length > 0) setProducts(mapped);
        }
      } catch {
        // Keep initial state if offline
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const kpis = useMemo(() => {
    const total = products.length;
    const availableCount = products.filter((p) => p.available).length;
    const lowStockCount = products.filter((p) => p.stock <= 6).length;
    const bestsellers = products.filter((p) => p.bestseller).length;
    return { total, availableCount, lowStockCount, bestsellers };
  }, [products]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (categoryFilter !== "All" && p.category !== categoryFilter)
        return false;
      if (availabilityFilter === "Available" && !p.available) return false;
      if (availabilityFilter === "Unavailable" && p.available) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    });
  }, [products, search, categoryFilter, availabilityFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginated = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const openAddModal = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      sku: `CH-${1001 + products.length}`,
    });
    setModalOpen(true);
  };

  const openEditModal = (product: AdminProductItem) => {
    setEditingId(product.id);
    setForm({
      sku: product.sku,
      name: product.name,
      category: product.category,
      description: product.description,
      price: product.price.toFixed(2),
      salePrice: product.salePrice ? product.salePrice.toFixed(2) : "",
      image: product.image,
      stock: String(product.stock),
      available: product.available,
      bestseller: product.bestseller,
      featured: product.featured,
    });
    setModalOpen(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", "products");
      const res = await fetch("/api/v1/admin/uploads", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        showToast({
          title: "Upload failed",
          description: data?.error?.message || "Could not upload image.",
          variant: "error",
        });
        return;
      }
      setForm((prev) => ({ ...prev, image: data.asset.url }));
      showToast({
        title: "Image uploaded",
        description: "Saved to local storage provider.",
        variant: "success",
      });
    } catch {
      showToast({
        title: "Upload error",
        description: "Unable to upload image.",
        variant: "error",
      });
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const price = parseFloat(form.price);
    const salePrice = form.salePrice ? parseFloat(form.salePrice) : undefined;
    const stock = parseInt(form.stock, 10);

    if (!form.name.trim() || Number.isNaN(price) || price <= 0) {
      showToast({
        title: "Invalid product details",
        description: "Please provide a valid name and price.",
        variant: "error",
      });
      return;
    }

    const basePriceMinor = Math.round(price * 100);
    const categoryId = categoryIdByName[form.category];

    if (editingId) {
      const res = await fetch(`/api/v1/admin/products/${editingId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          description:
            form.description.trim() || "Handcrafted daily at Crumb & Hearth.",
          ...(categoryId ? { categoryId } : {}),
          basePriceMinor,
          imageUrl: form.image.trim() || EMPTY_FORM.image,
          isBestseller: form.bestseller,
          isFeatured: form.featured,
          isActive: form.available,
        }),
      });
      if (!res.ok) {
        showToast({ title: "Failed to update product", variant: "error" });
        return;
      }
      const payload: AdminProductItem = {
        id: editingId,
        sku: form.sku.trim() || `CH-${1001 + products.length}`,
        name: form.name.trim(),
        category: form.category,
        description:
          form.description.trim() || "Handcrafted daily at Crumb & Hearth.",
        price,
        salePrice:
          salePrice && !Number.isNaN(salePrice) && salePrice > 0
            ? salePrice
            : undefined,
        image: form.image.trim() || EMPTY_FORM.image,
        stock: Number.isNaN(stock) ? 0 : Math.max(0, stock),
        available: form.available,
        bestseller: form.bestseller,
        featured: form.featured,
      };
      setProducts((prev) =>
        prev.map((p) => (p.id === editingId ? payload : p))
      );
      showToast({
        title: "Product updated",
        description: payload.name,
        variant: "success",
      });
    } else {
      const slug = form.name
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
      const res = await fetch("/api/v1/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sku: form.sku.trim() || `CH-${1001 + products.length}`,
          slug: `${slug}-${Date.now()}`,
          name: form.name.trim(),
          description:
            form.description.trim() || "Handcrafted daily at Crumb & Hearth.",
          categoryId: categoryId || Object.values(categoryIdByName)[0],
          basePriceMinor,
          imageUrl: form.image.trim() || EMPTY_FORM.image,
          isBestseller: form.bestseller,
          isFeatured: form.featured,
          initialStock: Number.isNaN(stock) ? 20 : Math.max(0, stock),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast({
          title: "Failed to create product",
          description: data?.error?.message || "Check fields.",
          variant: "error",
        });
        return;
      }
      const created: AdminProductItem = {
        id: data.product.id,
        sku: data.product.sku,
        name: data.product.name,
        category: form.category,
        description: data.product.description,
        price: data.product.basePriceMinor / 100,
        image: data.product.imageUrl,
        stock: Number.isNaN(stock) ? 20 : Math.max(0, stock),
        available: true,
        bestseller: form.bestseller,
        featured: form.featured,
      };
      setProducts((prev) => [created, ...prev]);
      showToast({
        title: "Product created",
        description: created.name,
        variant: "success",
      });
    }
    setModalOpen(false);
  };

  const toggleAvailable = (id: string) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, available: !p.available } : p))
    );
    showToast({
      title: "Availability updated",
      variant: "info",
    });
  };

  return (
    <AdminLayout>
      <div className="mx-auto max-w-[1400px] space-y-6">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="font-serif text-3xl text-[#35251F] sm:text-4xl">
              Products Management
            </h1>
            <p className="mt-1 text-sm text-[#85776E]">
              Manage artisan breads, pastries, cakes, pricing, stock, and
              featured badges.
            </p>
          </div>
          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center gap-2 self-start rounded-full bg-[#4A3027] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#F8F3EA] transition-colors hover:bg-[#C7855A] sm:self-auto cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Add Product
          </button>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <AdminKpiCard
            label="Total Products"
            value={kpis.total}
            subtitle="Active in bakehouse catalog"
            icon={<Croissant className="h-4 w-4 text-[#C7855A]" />}
            tone="peach"
          />
          <AdminKpiCard
            label="Available Today"
            value={kpis.availableCount}
            subtitle="Ready for online ordering"
            icon={<PackageCheck className="h-4 w-4 text-[#2E7D4F]" />}
            tone="sage"
          />
          <AdminKpiCard
            label="Low Stock Items"
            value={kpis.lowStockCount}
            subtitle="6 or fewer remaining"
            icon={<AlertTriangle className="h-4 w-4 text-[#B9722D]" />}
            tone="amber"
          />
          <AdminKpiCard
            label="Bestsellers"
            value={kpis.bestsellers}
            subtitle="Highlighted on storefront"
            icon={<Award className="h-4 w-4 text-[#6D4CA5]" />}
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
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search by product name or SKU..."
              className="w-full rounded-xl border border-[#E5D8C8] bg-[#F8F3EA] py-2.5 pl-10 pr-4 text-sm text-[#35251F] focus:border-[#C7855A] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-3">
            <select
              aria-label="Filter by category"
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(
                  e.target.value as ProductCategory | "All"
                );
                setCurrentPage(1);
              }}
              className="rounded-xl border border-[#E5D8C8] bg-[#F8F3EA] px-3.5 py-2.5 text-xs font-medium text-[#35251F] focus:border-[#C7855A] focus:outline-none"
            >
              <option value="All">All Categories</option>
              {PRODUCT_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by availability"
              value={availabilityFilter}
              onChange={(e) => {
                setAvailabilityFilter(
                  e.target.value as "All" | "Available" | "Unavailable"
                );
                setCurrentPage(1);
              }}
              className="rounded-xl border border-[#E5D8C8] bg-[#F8F3EA] px-3.5 py-2.5 text-xs font-medium text-[#35251F] focus:border-[#C7855A] focus:outline-none"
            >
              <option value="All">All Availability</option>
              <option value="Available">Available</option>
              <option value="Unavailable">Unavailable</option>
            </select>
          </div>
        </div>

        {/* Products Table */}
        {paginated.length === 0 ? (
          <AdminEmptyState
            icon={<Croissant className="h-5 w-5" />}
            title="No products match your filters"
            description="Adjust your search or category filter, or add a new artisan creation."
            actionLabel="Reset Filters"
            onAction={() => {
              setSearch("");
              setCategoryFilter("All");
              setAvailabilityFilter("All");
            }}
          />
        ) : (
          <div className="overflow-hidden rounded-2xl border border-[#E5D8C8] bg-[#FFFCF7] shadow-[0_6px_24px_rgba(53,32,24,0.04)]">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[880px] text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E5D8C8] bg-[#F8F3EA]/70 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#85776E]">
                    <th className="px-5 py-3.5">Product</th>
                    <th className="px-4 py-3.5">SKU</th>
                    <th className="px-4 py-3.5">Category</th>
                    <th className="px-4 py-3.5">Price</th>
                    <th className="px-4 py-3.5">Stock</th>
                    <th className="px-4 py-3.5">Badges</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFE5D8]">
                  {paginated.map((p) => (
                    <tr key={p.id} className="hover:bg-[#F8F3EA]/55">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="relative h-12 w-14 shrink-0 overflow-hidden rounded-lg border border-[#E5D8C8] bg-[#EFE5D8]">
                            <Image
                              src={p.image}
                              alt={p.name}
                              fill
                              sizes="56px"
                              className="object-cover"
                            />
                          </div>
                          <div className="max-w-[210px]">
                            <p className="truncate font-serif text-sm font-semibold text-[#35251F]">
                              {p.name}
                            </p>
                            <p className="truncate text-[11px] text-[#85776E]">
                              {p.description}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 font-mono text-[11px] text-[#85776E]">
                        {p.sku}
                      </td>
                      <td className="px-4 py-3.5 text-[#35251F]">
                        {p.category}
                      </td>
                      <td className="px-4 py-3.5">
                        {p.salePrice ? (
                          <div>
                            <span className="font-semibold text-[#C7855A]">
                              {formatPrice(p.salePrice)}
                            </span>
                            <span className="ml-1.5 text-[11px] text-[#85776E] line-through">
                              {formatPrice(p.price)}
                            </span>
                          </div>
                        ) : (
                          <span className="font-semibold text-[#35251F]">
                            {formatPrice(p.price)}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={cn(
                            "font-semibold",
                            p.stock === 0
                              ? "text-[#b44332]"
                              : p.stock <= 6
                                ? "text-[#B9722D]"
                                : "text-[#2E7D4F]"
                          )}
                        >
                          {p.stock} left
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex flex-wrap gap-1">
                          {p.bestseller && (
                            <span className="rounded-full bg-[#C7855A] px-2 py-0.5 text-[10px] font-semibold text-[#F8F3EA]">
                              Bestseller
                            </span>
                          )}
                          {p.featured && (
                            <span className="rounded-full bg-[#4A3027] px-2 py-0.5 text-[10px] font-semibold text-[#F8F3EA]">
                              Featured
                            </span>
                          )}
                          {!p.bestseller && !p.featured && (
                            <span className="text-[11px] text-[#85776E]">—</span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <button
                          type="button"
                          onClick={() => toggleAvailable(p.id)}
                          className={cn(
                            "rounded-full px-3 py-1 text-[11px] font-semibold transition-colors cursor-pointer",
                            p.available
                              ? "bg-[#E6F4EA] text-[#1E6B3A]"
                              : "bg-[#EFE5D8] text-[#85776E]"
                          )}
                        >
                          {p.available ? "Available" : "Hidden"}
                        </button>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditModal(p)}
                            aria-label={`Edit ${p.name}`}
                            className="rounded-lg border border-[#E5D8C8] bg-[#F8F3EA] p-1.5 text-[#4A3027] hover:border-[#C7855A] cursor-pointer"
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(p)}
                            aria-label={`Delete ${p.name}`}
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

            <AdminPagination
              currentPage={safePage}
              totalPages={totalPages}
              totalItems={filtered.length}
              pageSize={PAGE_SIZE}
              label="products"
              onPageChange={setCurrentPage}
            />
          </div>
        )}
      </div>

      {/* Add / Edit Product Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={editingId ? "Edit Product" : "Add New Product"}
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
                {editingId ? "Edit Product" : "Add New Product"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="p-1 text-[#85776E] hover:text-[#35251F] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-[#35251F]">
                  Product Name *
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
                  SKU
                </label>
                <input
                  type="text"
                  value={form.sku}
                  onChange={(e) => setForm({ ...form, sku: e.target.value })}
                  className="w-full rounded-xl border border-[#E5D8C8] bg-[#F8F3EA] px-3.5 py-2 text-sm focus:border-[#C7855A] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-[#35251F]">
                  Category
                </label>
                <select
                  value={form.category}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      category: e.target.value as ProductCategory,
                    })
                  }
                  className="w-full rounded-xl border border-[#E5D8C8] bg-[#F8F3EA] px-3 py-2 text-sm focus:border-[#C7855A] focus:outline-none"
                >
                  {PRODUCT_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#35251F]">
                  Price ($) *
                </label>
                <input
                  type="number"
                  step="0.25"
                  required
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  className="w-full rounded-xl border border-[#E5D8C8] bg-[#F8F3EA] px-3 py-2 text-sm focus:border-[#C7855A] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#35251F]">
                  Sale Price ($)
                </label>
                <input
                  type="number"
                  step="0.25"
                  placeholder="Optional"
                  value={form.salePrice}
                  onChange={(e) =>
                    setForm({ ...form, salePrice: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#E5D8C8] bg-[#F8F3EA] px-3 py-2 text-sm focus:border-[#C7855A] focus:outline-none"
                />
              </div>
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

            {/* Image URL + Upload Preview */}
            <div className="grid grid-cols-1 items-center gap-4 rounded-xl border border-[#E5D8C8] bg-[#F8F3EA]/70 p-3.5 sm:grid-cols-12">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg border border-[#E5D8C8] bg-[#EFE5D8] sm:col-span-4">
                <Image
                  src={form.image}
                  alt="Product preview"
                  fill
                  sizes="140px"
                  className="object-cover"
                />
              </div>
              <div className="space-y-2.5 sm:col-span-8">
                <label className="block text-xs font-semibold text-[#35251F]">
                  Product Image URL or Upload
                </label>
                <input
                  type="url"
                  value={form.image}
                  onChange={(e) => setForm({ ...form, image: e.target.value })}
                  className="w-full rounded-lg border border-[#E5D8C8] bg-white px-3 py-1.5 text-xs focus:border-[#C7855A] focus:outline-none"
                />
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#4A3027] px-3.5 py-1.5 text-[11px] font-semibold text-[#4A3027] hover:bg-[#4A3027] hover:text-[#F8F3EA]">
                  <Upload className="h-3.5 w-3.5" />
                  <span>{uploadingImage ? "Uploading..." : "Upload Image"}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="sr-only"
                  />
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#35251F]">
                  Stock Quantity
                </label>
                <input
                  type="number"
                  min={0}
                  value={form.stock}
                  onChange={(e) => setForm({ ...form, stock: e.target.value })}
                  className="w-full rounded-xl border border-[#E5D8C8] bg-[#F8F3EA] px-3.5 py-2 text-sm focus:border-[#C7855A] focus:outline-none"
                />
              </div>
              <div className="flex flex-wrap items-center gap-4 pt-5 text-xs">
                <label className="flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.available}
                    onChange={(e) =>
                      setForm({ ...form, available: e.target.checked })
                    }
                    className="accent-[#4A3027]"
                  />
                  Available
                </label>
                <label className="flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.bestseller}
                    onChange={(e) =>
                      setForm({ ...form, bestseller: e.target.checked })
                    }
                    className="accent-[#4A3027]"
                  />
                  Bestseller
                </label>
                <label className="flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) =>
                      setForm({ ...form, featured: e.target.checked })
                    }
                    className="accent-[#4A3027]"
                  />
                  Featured
                </label>
              </div>
            </div>

            <div className="flex justify-end gap-3 border-t border-[#E5D8C8] pt-4">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-full border border-[#E5D8C8] px-5 py-2 text-xs font-semibold text-[#35251F] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-full bg-[#4A3027] px-6 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#F8F3EA] hover:bg-[#C7855A] cursor-pointer"
              >
                {editingId ? "Save Changes" : "Create Product"}
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Product?"
        description={`Are you sure you want to remove "${deleteTarget?.name}" from the catalog?`}
        confirmLabel="Delete Product"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            setProducts((prev) => prev.filter((p) => p.id !== deleteTarget.id));
            showToast({
              title: "Product removed",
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
