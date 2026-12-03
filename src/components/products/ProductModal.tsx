"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { Clock, Minus, Plus, X } from "lucide-react";
import { Product } from "@/types/bakery";
import { formatPrice } from "@/lib/format";
import { useCart } from "@/context/CartContext";

interface ProductModalProps {
  product: Product | null;
  onClose: () => void;
}

export function ProductModal({ product, onClose }: ProductModalProps) {
  const [quantity, setQuantity] = useState(1);
  const { addItem } = useCart();

  const handleClose = () => {
    setQuantity(1);
    onClose();
  };

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setQuantity(1);
        onClose();
      }
    };
    if (product) {
      window.addEventListener("keydown", handleKey);
    }
    return () => window.removeEventListener("keydown", handleKey);
  }, [product, onClose]);

  return (
    <AnimatePresence>
      {product && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={product.name}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="fixed inset-0 bg-[#29221f]/60 backdrop-blur-[2px]"
          />

          <motion.div
            key={product.id}
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="relative z-10 grid max-h-[90vh] w-full max-w-4xl grid-cols-1 overflow-y-auto border border-[#dfd2c1] bg-[#f8f3ea] shadow-2xl md:grid-cols-2"
          >
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close product details"
              className="absolute right-4 top-4 z-20 flex h-9 w-9 items-center justify-center border border-[#dfd2c1] bg-[#f8f3ea]/95 text-[#29221f] transition-colors hover:bg-[#4a3027] hover:text-[#f8f3ea] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            {/* Left Image */}
            <div className="relative aspect-[4/3] w-full bg-[#efe5d8] md:aspect-auto md:min-h-[460px]">
              <Image
                src={product.image}
                alt={product.alt}
                fill
                sizes="(max-width: 768px) 100vw, 450px"
                className="object-cover"
              />
            </div>

            {/* Right Details */}
            <div className="flex flex-col justify-between p-6 sm:p-8">
              <div>
                <div className="flex flex-wrap items-center gap-2 pr-8">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#c7855a]">
                    {product.category}
                  </span>
                  <span className="text-xs text-[#6b5850]">·</span>
                  <span className="text-xs text-[#6b5850]">
                    {product.weightOrSize}
                  </span>
                </div>

                <h2 className="mt-2 font-serif text-2xl text-[#29221f] sm:text-3xl">
                  {product.name}
                </h2>

                <div className="mt-3 flex items-center gap-4">
                  <span className="font-serif text-2xl text-[#4a3027]">
                    {formatPrice(product.price)}
                  </span>
                  <span className="border border-[#dfd2c1] bg-[#efe5d8] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#4a3027]">
                    {product.availability}
                  </span>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-[#6b5850]">
                  {product.description}
                </p>

                {product.bakeTime && (
                  <div className="mt-4 flex items-center gap-2 text-xs text-[#4a3027]">
                    <Clock className="h-3.5 w-3.5 text-[#c7855a]" />
                    <span>Fresh from the oven: {product.bakeTime}</span>
                  </div>
                )}

                <div className="mt-5 border-t border-[#dfd2c1] pt-4">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#4a3027]">
                    Key Ingredients
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#6b5850]">
                    {product.ingredients.join(" · ")}
                  </p>
                </div>

                <div className="mt-3">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#4a3027]">
                    Allergens
                  </p>
                  <p className="mt-1 text-xs text-[#6b5850]">
                    Contains: {product.allergens.join(", ")}
                  </p>
                </div>
              </div>

              <div className="mt-7 flex flex-col gap-3 border-t border-[#dfd2c1] pt-5 sm:flex-row sm:items-center">
                <div className="inline-flex items-center justify-between border border-[#dfd2c1] bg-white/70 sm:justify-start">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="px-3.5 py-3 text-[#4a3027] transition-colors hover:bg-[#efe5d8] cursor-pointer"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="min-w-10 text-center text-sm font-medium text-[#29221f]">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => q + 1)}
                    aria-label="Increase quantity"
                    className="px-3.5 py-3 text-[#4a3027] transition-colors hover:bg-[#efe5d8] cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={product.availability === "Sold Out"}
                  onClick={() => {
                    addItem(product, quantity);
                    handleClose();
                  }}
                  className="flex-1 bg-[#4a3027] px-6 py-3.5 text-xs font-medium uppercase tracking-[0.16em] text-[#f8f3ea] transition-colors hover:bg-[#37221b] disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer"
                >
                  {product.availability === "Sold Out"
                    ? "Sold Out Today"
                    : `Add to Basket — ${formatPrice(product.price * quantity)}`}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
