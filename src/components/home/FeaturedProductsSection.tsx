"use client";

import React, { useState } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Product } from "@/types/bakery";
import { useToast } from "@/context/ToastContext";
import { MenuProductCard } from "@/components/menu/MenuProductCard";
import { ProductModal } from "@/components/products/ProductModal";

export function FeaturedProductsSection({
  products,
}: {
  products: Product[];
}) {
  const { showToast } = useToast();
  const [startIndex, setStartIndex] = useState(0);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const visibleCount = 4;
  const visibleProducts = Array.from(
    { length: Math.min(visibleCount, products.length) },
    (_, i) => products[(startIndex + i) % products.length]
  );

  const handlePrev = () => {
    setStartIndex((prev) => (prev - 1 + products.length) % products.length);
  };

  const handleNext = () => {
    setStartIndex((prev) => (prev + 1) % products.length);
  };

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

  return (
    <section className="relative overflow-hidden bg-[#29221f] py-16 sm:py-20">
      <Image
        src="/featured-creations-bg.jpg"
        alt="Warm artisan bakery table with wheat, flour, and croissant"
        fill
        sizes="100vw"
        className="object-cover object-center"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[#29221f]/50"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <span className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#c7855a]">
                Our Signature Picks
              </span>
              <span className="h-[1px] w-10 bg-[#c7855a]/70" />
            </div>
            <h2 className="mt-2 font-serif text-3xl text-[#f8f3ea] sm:text-4xl">
              Featured Creations
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous featured products"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#efe5d8]/30 bg-[#29221f]/60 text-[#f8f3ea] backdrop-blur-sm transition-colors hover:border-[#c7855a] hover:bg-[#c7855a] cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next featured products"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#efe5d8]/30 bg-[#29221f]/60 text-[#f8f3ea] backdrop-blur-sm transition-colors hover:border-[#c7855a] hover:bg-[#c7855a] cursor-pointer"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {visibleProducts.map((product) => (
            <MenuProductCard
              key={product.id}
              product={product}
              isWishlisted={wishlistIds.includes(product.id)}
              onToggleWishlist={handleToggleWishlist}
              onQuickView={(p) => setSelectedProduct(p)}
            />
          ))}
        </div>
      </div>

      <ProductModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
      />
    </section>
  );
}
