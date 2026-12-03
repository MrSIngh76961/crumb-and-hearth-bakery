"use client";

import React from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { Eye, Plus } from "lucide-react";
import { Product } from "@/types/bakery";
import { formatPrice, cn } from "@/lib/format";
import { useCart } from "@/context/CartContext";

interface ProductCardProps {
  product: Product;
  onQuickView?: (product: Product) => void;
}

export function ProductCard({ product, onQuickView }: ProductCardProps) {
  const { addItem } = useCart();
  const isSoldOut = product.availability === "Sold Out";

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="group flex h-full flex-col border border-[#dfd2c1] bg-[#f8f3ea] transition-all duration-300 hover:border-[#c7855a] hover:bg-[#efe5d8]/85 hover:shadow-[0_14px_34px_rgba(74,48,39,0.1)]"
    >
      {/* Image */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#efe5d8]">
        <Image
          src={product.image}
          alt={product.alt}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
        />

        {/* Availability Badge */}
        <div className="absolute left-3.5 top-3.5">
          <span
            className={cn(
              "inline-block px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em]",
              product.availability === "Available Today" &&
                "bg-[#f8f3ea]/95 text-[#29221f]",
              product.availability === "Limited Batch" &&
                "bg-[#c7855a] text-[#f8f3ea]",
              product.availability === "Pre-Order Only" &&
                "bg-[#4a3027] text-[#f8f3ea]",
              product.availability === "Sold Out" &&
                "bg-[#29221f]/80 text-[#efe5d8]"
            )}
          >
            {product.availability}
          </span>
        </div>

        {/* Quick View Trigger */}
        {onQuickView && (
          <button
            type="button"
            onClick={() => onQuickView(product)}
            aria-label={`Quick view ${product.name}`}
            className="absolute bottom-3.5 right-3.5 flex items-center gap-1.5 border border-[#dfd2c1] bg-[#f8f3ea]/95 px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.12em] text-[#29221f] opacity-100 shadow-sm transition-all duration-200 hover:bg-[#4a3027] hover:text-[#f8f3ea] sm:opacity-0 sm:group-hover:opacity-100 cursor-pointer"
          >
            <Eye className="h-3.5 w-3.5" />
            <span>Quick View</span>
          </button>
        )}
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#c7855a]">
            {product.category}
          </p>
          <span className="text-xs text-[#6b5850]">{product.weightOrSize}</span>
        </div>

        <h3 className="mt-2 font-serif text-xl leading-snug text-[#29221f]">
          {onQuickView ? (
            <button
              type="button"
              onClick={() => onQuickView(product)}
              className="text-left transition-colors hover:text-[#4a3027] cursor-pointer"
            >
              {product.name}
            </button>
          ) : (
            product.name
          )}
        </h3>

        <p className="mt-2.5 flex-1 text-sm leading-relaxed text-[#6b5850]">
          {product.shortDescription}
        </p>

        <div className="mt-6 flex items-center justify-between border-t border-[#dfd2c1] pt-4">
          <span className="font-serif text-xl text-[#29221f]">
            {formatPrice(product.price)}
          </span>

          <button
            type="button"
            disabled={isSoldOut}
            onClick={() => addItem(product, 1)}
            className="inline-flex items-center gap-1.5 bg-[#4a3027] px-4 py-2.5 text-[11px] font-medium uppercase tracking-[0.14em] text-[#f8f3ea] transition-colors hover:bg-[#37221b] disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>{isSoldOut ? "Sold Out" : "Add to Basket"}</span>
          </button>
        </div>
      </div>
    </motion.article>
  );
}
