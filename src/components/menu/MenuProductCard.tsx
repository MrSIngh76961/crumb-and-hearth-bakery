"use client";

import React from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { Heart, ShoppingCart } from "lucide-react";
import { Product } from "@/types/bakery";
import { cn, formatPrice } from "@/lib/format";
import { useCart } from "@/context/CartContext";

interface MenuProductCardProps {
  product: Product;
  isWishlisted: boolean;
  onToggleWishlist: (product: Product) => void;
  onQuickView: (product: Product) => void;
}

export function MenuProductCard({
  product,
  isWishlisted,
  onToggleWishlist,
  onQuickView,
}: MenuProductCardProps) {
  const { addItem } = useCart();
  const isSoldOut = product.availability === "Sold Out";

  const badgeLabel = product.bestSeller
    ? "Bestseller"
    : product.availability === "Limited Batch"
      ? "Limited Batch"
      : product.freshlyBaked
        ? "New"
        : product.availability === "Pre-Order Only"
          ? "Pre-Order"
          : null;

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className="group relative mt-3 flex h-full flex-col rounded-2xl border border-[#dfd2c1] bg-[#f8f3ea] p-3.5 pt-5 shadow-[0_6px_24px_rgba(74,48,39,0.05)] transition-all duration-300 hover:-translate-y-1 hover:border-[#c7855a] hover:bg-[#efe5d8] hover:shadow-[0_16px_36px_rgba(74,48,39,0.12)]"
    >
      {/* Top-Border Badge */}
      {badgeLabel && (
        <span
          className={cn(
            "pointer-events-none absolute -top-3 left-5 z-20 rounded-full border border-[#dfd2c1] px-3 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] shadow-xs",
            badgeLabel === "Bestseller" && "bg-[#c7855a] text-[#f8f3ea]",
            badgeLabel === "New" && "bg-[#4a3027] text-[#f8f3ea]",
            (badgeLabel === "Limited Batch" || badgeLabel === "Pre-Order") &&
              "bg-[#29221f] text-[#f8f3ea]"
          )}
        >
          {badgeLabel}
        </span>
      )}

      {/* Top-Border Wishlist Button */}
      <button
        type="button"
        onClick={() => onToggleWishlist(product)}
        aria-label={
          isWishlisted
            ? `Remove ${product.name} from wishlist`
            : `Add ${product.name} to wishlist`
        }
        aria-pressed={isWishlisted}
        className={cn(
          "absolute -top-3.5 right-5 z-20 flex h-8 w-8 items-center justify-center rounded-full border shadow-xs transition-all cursor-pointer",
          isWishlisted
            ? "border-[#c7855a] bg-[#c7855a] text-[#f8f3ea]"
            : "border-[#dfd2c1] bg-[#f8f3ea] text-[#4a3027] hover:border-[#c7855a] hover:bg-[#4a3027] hover:text-[#f8f3ea]"
        )}
      >
        <Heart className={cn("h-4 w-4", isWishlisted && "fill-current")} />
      </button>

      {/* Rounded Image Container */}
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#efe5d8]">
        <button
          type="button"
          onClick={() => onQuickView(product)}
          aria-label={`Inspect ${product.name}`}
          className="relative block h-full w-full cursor-pointer"
        >
          <Image
            src={product.image}
            alt={product.alt}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover transition-transform duration-700 group-hover:scale-105"
          />
        </button>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col px-1.5 pb-1 pt-4">
        <h3 className="font-serif text-lg leading-snug text-[#29221f]">
          <button
            type="button"
            onClick={() => onQuickView(product)}
            className="text-left transition-colors hover:text-[#4a3027] cursor-pointer"
          >
            {product.name}
          </button>
        </h3>

        <p className="mt-1.5 line-clamp-2 flex-1 text-xs leading-relaxed text-[#6b5850]">
          {product.shortDescription}
        </p>

        <div className="mt-4 flex items-center justify-between gap-2 pt-2">
          <span className="font-serif text-lg font-semibold text-[#29221f]">
            {formatPrice(product.price)}
          </span>

          <button
            type="button"
            disabled={isSoldOut}
            onClick={() => addItem(product, 1)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#4a3027] px-3.5 py-2 text-[11px] font-medium tracking-wide text-[#f8f3ea] transition-colors hover:bg-[#c7855a] disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer"
          >
            <ShoppingCart className="h-3.5 w-3.5" />
            <span>{isSoldOut ? "Sold Out" : "Add to Cart"}</span>
          </button>
        </div>
      </div>
    </motion.article>
  );
}
