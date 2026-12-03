"use client";

import React, { useMemo, useRef, useState } from "react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  ChefHat,
  Heart,
  Search,
  ShoppingBag,
  Sparkles,
  Wheat,
  X,
} from "lucide-react";
import { PRODUCT_CATEGORIES, PRODUCTS } from "@/data/products";
import { Product, ProductCategory } from "@/types/bakery";
import { cn } from "@/lib/format";
import { useToast } from "@/context/ToastContext";
import { MenuProductCard } from "./MenuProductCard";
import { ProductModal } from "@/components/products/ProductModal";
import { EmptyState } from "@/components/common/EmptyState";

type SortOption = "popular" | "price-asc" | "price-desc" | "name-asc";

const CATEGORY_CARDS: Array<{
  id: ProductCategory | "All";
  label: string;
  image: string;
}> = [
  {
    id: "All",
    label: "All Items",
    image:
      "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "Artisan Breads",
    label: "Artisan Breads",
    image:
      "https://images.unsplash.com/photo-1586444248902-2f64eddc13df?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "Croissants & Pastries",
    label: "Croissants & Pastries",
    image:
      "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "Cakes",
    label: "Cakes",
    image:
      "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "Cookies",
    label: "Cookies",
    image:
      "https://images.unsplash.com/photo-1499636136210-6f4ee915583e?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "Desserts",
    label: "Desserts",
    image:
      "https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "Beverages",
    label: "Beverages",
    image:
      "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=600&q=80",
  },
];

const SERVICE_BENEFITS = [
  {
    icon: Wheat,
    title: "Premium Ingredients",
    subtitle: "Locally and ethically sourced",
  },
  {
    icon: ChefHat,
    title: "Baked Fresh Daily",
    subtitle: "From our artisan kitchen",
  },
  {
    icon: ShoppingBag,
    title: "Pickup & Delivery",
    subtitle: "Your way, anytime",
  },
  {
    icon: Heart,
    title: "Customer Favorites",
    subtitle: "Loved by our community",
  },
];

export function MenuCatalog() {
  const searchParams = useSearchParams();
  const initialCategoryParam = searchParams.get("category");
  const gridRef = useRef<HTMLDivElement>(null);
  const { showToast } = useToast();

  const validInitialCategory: ProductCategory | "All" =
    initialCategoryParam &&
    PRODUCT_CATEGORIES.includes(initialCategoryParam as ProductCategory)
      ? (initialCategoryParam as ProductCategory)
      : "All";

  const [activeCategory, setActiveCategory] =
    useState<ProductCategory | "All">(validInitialCategory);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("popular");
  const [specialsOnly, setSpecialsOnly] = useState(false);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const handleToggleWishlist = (product: Product) => {
    setWishlistIds((prev) => {
      const exists = prev.includes(product.id);
      showToast({
        title: exists ? "Removed from wishlist" : "Saved to wishlist",
        description: product.name,
        variant: exists ? "info" : "success",
      });
      return exists ? prev.filter((id) => id !== product.id) : [...prev, product.id];
    });
  };

  const filteredAndSortedProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = PRODUCTS.filter((product) => {
      if (specialsOnly && !product.freshlyBaked && !product.bestSeller) {
        return false;
      }
      const matchesCategory =
        activeCategory === "All" || product.category === activeCategory;
      if (!matchesCategory) return false;
      if (!query) return true;
      return (
        product.name.toLowerCase().includes(query) ||
        product.shortDescription.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query) ||
        product.ingredients.some((i) => i.toLowerCase().includes(query))
      );
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === "price-asc") return a.price - b.price;
      if (sortBy === "price-desc") return b.price - a.price;
      if (sortBy === "name-asc") return a.name.localeCompare(b.name);
      // Popular: bestsellers first, then featured
      const scoreA = (a.bestSeller ? 2 : 0) + (a.featured ? 1 : 0);
      const scoreB = (b.bestSeller ? 2 : 0) + (b.featured ? 1 : 0);
      return scoreB - scoreA;
    });
  }, [activeCategory, searchQuery, sortBy, specialsOnly]);

  const handleViewSpecials = () => {
    setActiveCategory("All");
    setSpecialsOnly(true);
    setSearchQuery("");
    gridRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="bg-[#f8f3ea]">
      {/* Visual Category Navigation Cards */}
      <section className="relative z-10 mx-auto -mt-8 max-w-7xl px-5 sm:px-8">
        <div
          role="tablist"
          aria-label="Product Categories"
          className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7"
        >
          {CATEGORY_CARDS.map((cat) => {
            const isActive = activeCategory === cat.id && !specialsOnly;
            return (
              <button
                key={cat.id}
                role="tab"
                type="button"
                aria-selected={isActive}
                onClick={() => {
                  setActiveCategory(cat.id);
                  setSpecialsOnly(false);
                }}
                className={cn(
                  "group flex flex-col overflow-hidden rounded-2xl border p-2 text-center shadow-sm transition-all duration-300 cursor-pointer",
                  isActive
                    ? "border-[#4a3027] bg-[#4a3027] text-[#f8f3ea] shadow-md"
                    : "border-[#dfd2c1] bg-[#f8f3ea] text-[#29221f] hover:-translate-y-0.5 hover:border-[#c7855a] hover:bg-[#efe5d8]"
                )}
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-[#efe5d8]">
                  <Image
                    src={cat.image}
                    alt={cat.label}
                    fill
                    sizes="(max-width: 640px) 45vw, 15vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <span className="mt-2.5 pb-1 text-xs font-medium tracking-wide">
                  {cat.label}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Main Toolbar & 4-Column Product Grid */}
      <section
        ref={gridRef}
        className="mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:py-14"
      >
        <div className="flex flex-col justify-between gap-5 border-b border-[#dfd2c1] pb-6 md:flex-row md:items-end">
          <div>
            <h2 className="font-serif text-2xl text-[#29221f] sm:text-3xl">
              {specialsOnly
                ? "Today's Oven Specials"
                : activeCategory === "All"
                  ? "All Creations"
                  : activeCategory}
            </h2>
            <div className="mt-1 flex items-center gap-3 text-xs text-[#6b5850]">
              <span>
                Showing {filteredAndSortedProducts.length} delicious{" "}
                {filteredAndSortedProducts.length === 1 ? "item" : "items"}
              </span>
              {specialsOnly && (
                <button
                  type="button"
                  onClick={() => setSpecialsOnly(false)}
                  className="font-medium text-[#c7855a] underline underline-offset-4 hover:text-[#4a3027] cursor-pointer"
                >
                  Show all items
                </button>
              )}
            </div>
          </div>

          {/* Search & Sort Controls */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6b5850]" />
              <label htmlFor="menu-search" className="sr-only">
                Search menu items
              </label>
              <input
                id="menu-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search breads, pastries, cakes..."
                className="w-full rounded-xl border border-[#dfd2c1] bg-white/75 py-2.5 pl-10 pr-9 text-sm text-[#29221f] placeholder:text-[#6b5850]/65 focus:border-[#4a3027] focus:bg-white focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6b5850] hover:text-[#29221f] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="shrink-0">
              <label htmlFor="menu-sort" className="sr-only">
                Sort products
              </label>
              <select
                id="menu-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="w-full rounded-xl border border-[#dfd2c1] bg-white/75 px-4 py-2.5 text-sm text-[#29221f] focus:border-[#4a3027] focus:bg-white focus:outline-none sm:w-auto"
              >
                <option value="popular">Sort: Popular</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="name-asc">Name: A to Z</option>
              </select>
            </div>
          </div>
        </div>

        {/* 4-Column Desktop Product Grid */}
        <div className="mt-9">
          {filteredAndSortedProducts.length === 0 ? (
            <EmptyState
              title="No matching bakes found"
              description="Try adjusting your search term or switching back to all items to explore today's full selection."
              actionLabel="Reset Filters"
              onAction={() => {
                setActiveCategory("All");
                setSpecialsOnly(false);
                setSearchQuery("");
              }}
            />
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredAndSortedProducts.map((product) => (
                <MenuProductCard
                  key={product.id}
                  product={product}
                  isWishlisted={wishlistIds.includes(product.id)}
                  onToggleWishlist={handleToggleWishlist}
                  onQuickView={(p) => setSelectedProduct(p)}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Today's Specials Promotional Banner */}
      <section className="mx-auto max-w-7xl px-5 pb-12 pt-4 sm:px-8">
        <div className="relative rounded-2xl bg-[#3f2820] text-[#f8f3ea] shadow-xl">
          <div className="absolute -top-3.5 left-7 z-20 inline-flex items-center gap-2 rounded-full border border-[#c7855a] bg-[#3f2820] px-4 py-1 text-xs font-semibold text-[#c7855a] shadow-sm sm:left-12">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Today&apos;s Special</span>
          </div>

          <div className="grid grid-cols-1 items-center overflow-hidden rounded-2xl lg:grid-cols-12">
            <div className="relative z-10 px-7 py-11 sm:px-12 sm:py-12 lg:col-span-7">
              <h2 className="font-serif text-3xl leading-tight text-[#f8f3ea] sm:text-4xl">
                Fresh Bakes, Hot from the Oven.
              </h2>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-[#efe5d8]/80">
                Discover our chef&apos;s daily picks, seasonal bakes, and
                limited-time hearth creations pulled warm every morning.
              </p>
              <button
                type="button"
                onClick={handleViewSpecials}
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#c7855a] px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#f8f3ea] transition-colors hover:bg-[#b57348] cursor-pointer"
              >
                View Today&apos;s Specials <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="relative min-h-[220px] w-full lg:col-span-5 lg:min-h-[300px]">
              <Image
                src="https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=1200&q=85"
                alt="Warm sliced artisan sourdough bread fresh from the oven"
                fill
                sizes="(max-width: 1024px) 100vw, 42vw"
                className="object-cover"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-r from-[#3f2820] via-[#3f2820]/35 to-transparent"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Service-Benefit Strip */}
      <section className="border-t border-[#dfd2c1] bg-[#efe5d8]/45 py-10">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-5 sm:grid-cols-2 sm:px-8 lg:grid-cols-4">
          {SERVICE_BENEFITS.map(({ icon: Icon, title, subtitle }) => (
            <div key={title} className="flex items-center gap-3.5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#dfd2c1] bg-[#f8f3ea] text-[#c7855a]">
                <Icon className="h-4 w-4" />
              </span>
              <div>
                <p className="font-serif text-base text-[#29221f]">{title}</p>
                <p className="text-xs text-[#6b5850]">{subtitle}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <ProductModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
      />
    </div>
  );
}
