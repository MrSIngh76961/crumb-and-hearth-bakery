"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Clock, Plus } from "lucide-react";
import { Product } from "@/types/bakery";
import { formatPrice } from "@/lib/format";
import { useCart } from "@/context/CartContext";
import { SectionHeading } from "@/components/common/SectionHeading";
import { ProductModal } from "@/components/products/ProductModal";

export function FreshlyBakedSection({ products }: { products: Product[] }) {
  const { addItem } = useCart();
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  return (
    <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:py-24">
      <SectionHeading
        eyebrow="Warm From the Stone Deck"
        title="Freshly Baked Showcase"
        description="Pulled from our granite hearth ovens on a daily rhythm. Tap any bake to inspect ingredients or reserve yours."
      />

      <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
        {products.map((product) => (
          <article
            key={product.id}
            className="group flex flex-col border border-[#dfd2c1] bg-[#f8f3ea] transition-all duration-300 hover:border-[#c7855a] hover:bg-[#efe5d8]/85 hover:shadow-[0_12px_30px_rgba(74,48,39,0.09)] sm:flex-row"
          >
            <button
              type="button"
              onClick={() => setSelectedProduct(product)}
              className="relative aspect-[4/3] w-full shrink-0 overflow-hidden bg-[#efe5d8] sm:aspect-auto sm:w-48 cursor-pointer"
            >
              <Image
                src={product.image}
                alt={product.alt}
                fill
                sizes="(max-width: 640px) 100vw, 200px"
                className="object-cover transition-transform duration-700 group-hover:scale-105"
              />
            </button>

            <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#c7855a]">
                    {product.category}
                  </span>
                  {product.bakeTime && (
                    <span className="inline-flex items-center gap-1 text-[11px] text-[#6b5850]">
                      <Clock className="h-3 w-3 text-[#c7855a]" />
                      {product.bakeTime}
                    </span>
                  )}
                </div>

                <h3 className="mt-1.5 font-serif text-xl text-[#29221f]">
                  <button
                    type="button"
                    onClick={() => setSelectedProduct(product)}
                    className="text-left transition-colors hover:text-[#4a3027] cursor-pointer"
                  >
                    {product.name}
                  </button>
                </h3>
                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#6b5850]">
                  {product.shortDescription}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-[#dfd2c1] pt-3.5">
                <span className="font-serif text-lg text-[#29221f]">
                  {formatPrice(product.price)}
                </span>
                <button
                  type="button"
                  onClick={() => addItem(product, 1)}
                  className="inline-flex items-center gap-1.5 border border-[#4a3027] px-3.5 py-2 text-[11px] font-medium uppercase tracking-[0.14em] text-[#4a3027] transition-colors hover:bg-[#4a3027] hover:text-[#f8f3ea] cursor-pointer"
                >
                  <Plus className="h-3 w-3" /> Add
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      <ProductModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
      />
    </section>
  );
}
