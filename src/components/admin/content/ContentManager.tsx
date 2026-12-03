"use client";

import React, { useState } from "react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { Edit2, FileText, HelpCircle, ImageIcon, MessageSquareQuote, Plus, Trash2, X } from "lucide-react";
import {
  CMSBannerRecord,
  CMSPageRecord,
  INITIAL_CMS_BANNERS,
  INITIAL_CMS_FAQS,
  INITIAL_CMS_PAGES,
  INITIAL_CMS_TESTIMONIALS,
} from "@/data/admin/modules";
import { cn } from "@/lib/format";
import { useToast } from "@/context/ToastContext";
import { AdminLayout } from "@/components/admin/AdminLayout";

type CMSTab = "banners" | "pages" | "testimonials" | "faqs";

export function ContentManager() {
  const searchParams = useSearchParams();
  const tabParam = searchParams.get("tab") as CMSTab | null;
  const initialTab: CMSTab =
    tabParam && ["banners", "pages", "testimonials", "faqs"].includes(tabParam)
      ? tabParam
      : "banners";

  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<CMSTab>(initialTab);

  const [banners, setBanners] = useState<CMSBannerRecord[]>(
    INITIAL_CMS_BANNERS
  );
  const [pages, setPages] = useState<CMSPageRecord[]>(INITIAL_CMS_PAGES);
  const [testimonials, setTestimonials] = useState(INITIAL_CMS_TESTIMONIALS);
  const [faqs, setFaqs] = useState(INITIAL_CMS_FAQS);

  // Simple modal for adding/editing active tab items
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [fieldA, setFieldA] = useState("");
  const [fieldB, setFieldB] = useState("");
  const [fieldC, setFieldC] = useState("");

  const openAdd = () => {
    setEditingId(null);
    setFieldA("");
    setFieldB("");
    setFieldC(
      activeTab === "banners"
        ? "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=1000&q=80"
        : ""
    );
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fieldA.trim()) return;

    if (activeTab === "banners") {
      if (editingId) {
        setBanners((prev) =>
          prev.map((b) =>
            b.id === editingId
              ? { ...b, title: fieldA, subtitle: fieldB, image: fieldC || b.image }
              : b
          )
        );
      } else {
        setBanners((prev) => [
          {
            id: `b-${Date.now()}`,
            title: fieldA,
            subtitle: fieldB || "Seasonal bakehouse showcase.",
            ctaText: "Explore Menu",
            image:
              fieldC ||
              "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=1000&q=80",
            published: true,
          },
          ...prev,
        ]);
      }
    } else if (activeTab === "pages") {
      if (editingId) {
        setPages((prev) =>
          prev.map((p) =>
            p.id === editingId
              ? { ...p, title: fieldA, excerpt: fieldB, updatedAt: "Just now" }
              : p
          )
        );
      } else {
        setPages((prev) => [
          ...prev,
          {
            id: `pg-${Date.now()}`,
            title: fieldA,
            slug: `/${fieldA.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
            excerpt: fieldB || "Custom bakery editorial page.",
            published: true,
            updatedAt: "Just now",
          },
        ]);
      }
    } else if (activeTab === "testimonials") {
      if (editingId) {
        setTestimonials((prev) =>
          prev.map((t) =>
            t.id === editingId
              ? { ...t, author: fieldA, quote: fieldB, location: fieldC || t.location }
              : t
          )
        );
      } else {
        setTestimonials((prev) => [
          {
            id: `t-${Date.now()}`,
            author: fieldA,
            quote: fieldB,
            role: "Bakehouse Guest",
            location: fieldC || "New York",
            rating: 5,
            published: true,
          },
          ...prev,
        ]);
      }
    } else if (activeTab === "faqs") {
      if (editingId) {
        setFaqs((prev) =>
          prev.map((f) =>
            f.id === editingId ? { ...f, question: fieldA, answer: fieldB } : f
          )
        );
      } else {
        setFaqs((prev) => [
          ...prev,
          {
            id: `faq-${Date.now()}`,
            question: fieldA,
            answer: fieldB,
            published: true,
          },
        ]);
      }
    }

    showToast({
      title: editingId ? "Content updated" : "Content added",
      variant: "success",
    });
    setModalOpen(false);
  };

  return (
    <AdminLayout>
      <div className="mx-auto max-w-[1400px] space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="font-serif text-3xl text-[#35251F] sm:text-4xl">
              Content Management (CMS)
            </h1>
            <p className="mt-1 text-sm text-[#85776E]">
              Manage homepage banners, website pages, guest testimonials, and
              FAQ entries.
            </p>
          </div>
          <button
            type="button"
            onClick={openAdd}
            className="inline-flex items-center gap-2 self-start rounded-full bg-[#4A3027] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#F8F3EA] hover:bg-[#C7855A] sm:self-auto cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Add Entry
          </button>
        </div>

        {/* Submenu Tabs */}
        <div className="flex flex-wrap gap-2 rounded-2xl border border-[#E5D8C8] bg-[#FFFCF7] p-3">
          {(
            [
              { id: "banners", label: "Banners", icon: ImageIcon },
              { id: "pages", label: "Pages", icon: FileText },
              {
                id: "testimonials",
                label: "Testimonials",
                icon: MessageSquareQuote,
              },
              { id: "faqs", label: "FAQs", icon: HelpCircle },
            ] as const
          ).map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={cn(
                "inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-colors cursor-pointer",
                activeTab === id
                  ? "bg-[#4A3027] text-[#F8F3EA]"
                  : "bg-[#F8F3EA] text-[#35251F] hover:bg-[#EFE5D8]"
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
            </button>
          ))}
        </div>

        {/* BANNERS */}
        {activeTab === "banners" && (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {banners.map((b) => (
              <article
                key={b.id}
                className="overflow-hidden rounded-2xl border border-[#E5D8C8] bg-[#FFFCF7] shadow-xs"
              >
                <div className="relative aspect-[16/8] w-full bg-[#EFE5D8]">
                  <Image
                    src={b.image}
                    alt={b.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setBanners((prev) =>
                        prev.map((x) =>
                          x.id === b.id ? { ...x, published: !x.published } : x
                        )
                      )
                    }
                    className={cn(
                      "absolute right-3 top-3 rounded-full px-3 py-1 text-[10px] font-semibold uppercase cursor-pointer",
                      b.published
                        ? "bg-[#E6F4EA] text-[#1E6B3A]"
                        : "bg-[#29221F]/80 text-[#F8F3EA]"
                    )}
                  >
                    {b.published ? "Published" : "Draft"}
                  </button>
                </div>
                <div className="p-5">
                  <h2 className="font-serif text-xl text-[#35251F]">
                    {b.title}
                  </h2>
                  <p className="mt-1 text-xs text-[#85776E]">{b.subtitle}</p>
                  <div className="mt-4 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(b.id);
                        setFieldA(b.title);
                        setFieldB(b.subtitle);
                        setFieldC(b.image);
                        setModalOpen(true);
                      }}
                      className="inline-flex items-center gap-1 rounded-full border border-[#E5D8C8] px-3 py-1 text-xs font-medium text-[#4A3027] cursor-pointer"
                    >
                      <Edit2 className="h-3 w-3" /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setBanners((prev) => prev.filter((x) => x.id !== b.id));
                        showToast({ title: "Banner removed", variant: "info" });
                      }}
                      className="inline-flex items-center gap-1 rounded-full border border-[#E5D8C8] px-3 py-1 text-xs font-medium text-[#b44332] cursor-pointer"
                    >
                      <Trash2 className="h-3 w-3" /> Delete
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* PAGES */}
        {activeTab === "pages" && (
          <div className="space-y-3">
            {pages.map((pg) => (
              <div
                key={pg.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E5D8C8] bg-[#FFFCF7] p-5"
              >
                <div>
                  <h2 className="font-serif text-xl text-[#35251F]">
                    {pg.title}{" "}
                    <span className="ml-2 font-mono text-xs text-[#C7855A]">
                      {pg.slug}
                    </span>
                  </h2>
                  <p className="mt-1 text-xs text-[#85776E]">{pg.excerpt}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setPages((prev) =>
                        prev.map((x) =>
                          x.id === pg.id
                            ? { ...x, published: !x.published }
                            : x
                        )
                      )
                    }
                    className={cn(
                      "rounded-full px-3 py-1 text-xs font-semibold cursor-pointer",
                      pg.published
                        ? "bg-[#E6F4EA] text-[#1E6B3A]"
                        : "bg-[#EFE5D8] text-[#85776E]"
                    )}
                  >
                    {pg.published ? "Published" : "Draft"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(pg.id);
                      setFieldA(pg.title);
                      setFieldB(pg.excerpt);
                      setFieldC("");
                      setModalOpen(true);
                    }}
                    className="rounded-lg border border-[#E5D8C8] bg-[#F8F3EA] p-2 text-[#4A3027] cursor-pointer"
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* TESTIMONIALS */}
        {activeTab === "testimonials" && (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {testimonials.map((t) => (
              <article
                key={t.id}
                className="rounded-2xl border border-[#E5D8C8] bg-[#FFFCF7] p-5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="font-serif text-lg text-[#35251F]">
                      {t.author}
                    </h2>
                    <p className="text-xs text-[#C7855A]">
                      {t.role} · {t.location}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setTestimonials((prev) =>
                        prev.map((x) =>
                          x.id === t.id
                            ? { ...x, published: !x.published }
                            : x
                        )
                      )
                    }
                    className={cn(
                      "rounded-full px-3 py-1 text-[11px] font-semibold cursor-pointer",
                      t.published
                        ? "bg-[#E6F4EA] text-[#1E6B3A]"
                        : "bg-[#EFE5D8] text-[#85776E]"
                    )}
                  >
                    {t.published ? "Published" : "Hidden"}
                  </button>
                </div>
                <p className="mt-3 text-xs italic leading-relaxed text-[#85776E]">
                  &ldquo;{t.quote}&rdquo;
                </p>
                <div className="mt-4 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(t.id);
                      setFieldA(t.author);
                      setFieldB(t.quote);
                      setFieldC(t.location);
                      setModalOpen(true);
                    }}
                    className="rounded-full border border-[#E5D8C8] px-3 py-1 text-xs text-[#4A3027] cursor-pointer"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setTestimonials((prev) =>
                        prev.filter((x) => x.id !== t.id)
                      )
                    }
                    className="rounded-full border border-[#E5D8C8] px-3 py-1 text-xs text-[#b44332] cursor-pointer"
                  >
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* FAQS */}
        {activeTab === "faqs" && (
          <div className="space-y-3">
            {faqs.map((faq) => (
              <div
                key={faq.id}
                className="rounded-2xl border border-[#E5D8C8] bg-[#FFFCF7] p-5"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2 className="font-serif text-lg text-[#35251F]">
                      {faq.question}
                    </h2>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#85776E]">
                      {faq.answer}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setFaqs((prev) =>
                          prev.map((x) =>
                            x.id === faq.id
                              ? { ...x, published: !x.published }
                              : x
                          )
                        )
                      }
                      className={cn(
                        "rounded-full px-3 py-1 text-[11px] font-semibold cursor-pointer",
                        faq.published
                          ? "bg-[#E6F4EA] text-[#1E6B3A]"
                          : "bg-[#EFE5D8] text-[#85776E]"
                      )}
                    >
                      {faq.published ? "Published" : "Hidden"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(faq.id);
                        setFieldA(faq.question);
                        setFieldB(faq.answer);
                        setFieldC("");
                        setModalOpen(true);
                      }}
                      className="rounded-lg border border-[#E5D8C8] bg-[#F8F3EA] p-1.5 text-[#4A3027] cursor-pointer"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setFaqs((prev) => prev.filter((x) => x.id !== faq.id))
                      }
                      className="rounded-lg border border-[#E5D8C8] bg-[#F8F3EA] p-1.5 text-[#b44332] cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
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
              <h2 className="font-serif text-2xl capitalize text-[#35251F]">
                {editingId ? `Edit ${activeTab}` : `Add ${activeTab}`}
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
                {activeTab === "testimonials"
                  ? "Author Name *"
                  : activeTab === "faqs"
                    ? "Question *"
                    : "Title *"}
              </label>
              <input
                type="text"
                required
                value={fieldA}
                onChange={(e) => setFieldA(e.target.value)}
                className="w-full rounded-xl border border-[#E5D8C8] bg-[#F8F3EA] px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#35251F]">
                {activeTab === "testimonials"
                  ? "Quote"
                  : activeTab === "faqs"
                    ? "Answer"
                    : "Subtitle / Excerpt"}
              </label>
              <textarea
                rows={3}
                value={fieldB}
                onChange={(e) => setFieldB(e.target.value)}
                className="w-full rounded-xl border border-[#E5D8C8] bg-[#F8F3EA] px-3 py-2 text-sm"
              />
            </div>

            {(activeTab === "banners" || activeTab === "testimonials") && (
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#35251F]">
                  {activeTab === "banners" ? "Banner Image URL" : "Location"}
                </label>
                <input
                  type="text"
                  value={fieldC}
                  onChange={(e) => setFieldC(e.target.value)}
                  className="w-full rounded-xl border border-[#E5D8C8] bg-[#F8F3EA] px-3 py-2 text-sm"
                />
              </div>
            )}

            <button
              type="submit"
              className="w-full rounded-full bg-[#4A3027] py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#F8F3EA] hover:bg-[#C7855A] cursor-pointer"
            >
              Save Changes
            </button>
          </form>
        </div>
      )}
    </AdminLayout>
  );
}
