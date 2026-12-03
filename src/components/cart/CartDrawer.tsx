"use client";

import React, { useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Minus, Plus, ShoppingBag, Trash2, X, ArrowRight } from "lucide-react";
import {
  FREE_DELIVERY_THRESHOLD,
  useCart,
} from "@/context/CartContext";
import { formatPrice } from "@/lib/format";

export function CartDrawer() {
  const {
    items,
    isDrawerOpen,
    closeDrawer,
    subtotal,
    itemCount,
    updateQuantity,
    removeItem,
  } = useCart();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isDrawerOpen) {
        closeDrawer();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isDrawerOpen, closeDrawer]);

  const remainingForFreeDelivery = Math.max(0, FREE_DELIVERY_THRESHOLD - subtotal);
  const progressPct = Math.min(100, (subtotal / FREE_DELIVERY_THRESHOLD) * 100);

  return (
    <AnimatePresence>
      {isDrawerOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={closeDrawer}
            aria-hidden="true"
            className="fixed inset-0 z-50 bg-[#29221f]/50 backdrop-blur-[2px]"
          />

          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Shopping Basket"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 32 }}
            className="fixed bottom-0 right-0 top-0 z-50 flex w-full max-w-md flex-col border-l border-[#dfd2c1] bg-[#f8f3ea] shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#dfd2c1] px-6 py-5">
              <div>
                <h2 className="font-serif text-2xl text-[#29221f]">
                  Your Basket
                </h2>
                <p className="text-xs text-[#6b5850]">
                  {itemCount} {itemCount === 1 ? "item" : "items"} selected
                </p>
              </div>
              <button
                type="button"
                onClick={closeDrawer}
                aria-label="Close basket"
                className="p-2 text-[#6b5850] transition-colors hover:text-[#29221f] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Free Delivery Progress */}
            <div className="border-b border-[#dfd2c1] bg-[#efe5d8]/65 px-6 py-3.5">
              <p className="text-xs text-[#4a3027]">
                {remainingForFreeDelivery > 0 ? (
                  <>
                    Add{" "}
                    <span className="font-semibold">
                      {formatPrice(remainingForFreeDelivery)}
                    </span>{" "}
                    more for complimentary local delivery.
                  </>
                ) : (
                  <span className="font-medium text-[#4a3027]">
                    You&apos;ve unlocked complimentary local delivery.
                  </span>
                )}
              </p>
              <div className="mt-2 h-1.5 w-full overflow-hidden bg-[#dfd2c1]">
                <div
                  className="h-full bg-[#c7855a] transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto px-6 py-5">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <div className="mb-4 flex h-14 w-14 items-center justify-center border border-[#dfd2c1] bg-[#efe5d8]/60 text-[#c7855a]">
                    <ShoppingBag className="h-6 w-6" />
                  </div>
                  <p className="font-serif text-xl text-[#29221f]">
                    Your basket is empty
                  </p>
                  <p className="mt-2 max-w-xs text-sm text-[#6b5850]">
                    Explore our morning loaves, laminated pastries, and seasonal
                    cakes.
                  </p>
                  <Link
                    href="/menu"
                    onClick={closeDrawer}
                    className="mt-6 inline-flex items-center gap-2 bg-[#4a3027] px-6 py-3 text-xs font-medium uppercase tracking-[0.16em] text-[#f8f3ea] transition-colors hover:bg-[#37221b]"
                  >
                    Browse Menu <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              ) : (
                <ul className="divide-y divide-[#dfd2c1]">
                  {items.map(({ product, quantity }) => (
                    <li key={product.id} className="flex gap-4 py-4">
                      <div className="relative h-20 w-20 shrink-0 overflow-hidden border border-[#dfd2c1] bg-[#efe5d8]">
                        <Image
                          src={product.image}
                          alt={product.alt}
                          fill
                          sizes="80px"
                          className="object-cover"
                        />
                      </div>
                      <div className="flex min-w-0 flex-1 flex-col justify-between">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="font-serif text-base text-[#29221f]">
                              {product.name}
                            </h3>
                            <p className="text-xs text-[#6b5850]">
                              {product.weightOrSize}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeItem(product.id)}
                            aria-label={`Remove ${product.name}`}
                            className="p-1 text-[#6b5850]/70 transition-colors hover:text-[#b44332] cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="mt-3 flex items-center justify-between">
                          <div className="inline-flex items-center border border-[#dfd2c1] bg-white/60">
                            <button
                              type="button"
                              onClick={() =>
                                updateQuantity(product.id, quantity - 1)
                              }
                              aria-label={`Decrease quantity of ${product.name}`}
                              className="px-2.5 py-1.5 text-[#4a3027] transition-colors hover:bg-[#efe5d8] cursor-pointer"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="min-w-7 text-center text-xs font-medium text-[#29221f]">
                              {quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                updateQuantity(product.id, quantity + 1)
                              }
                              aria-label={`Increase quantity of ${product.name}`}
                              className="px-2.5 py-1.5 text-[#4a3027] transition-colors hover:bg-[#efe5d8] cursor-pointer"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>
                          <span className="text-sm font-medium text-[#29221f]">
                            {formatPrice(product.price * quantity)}
                          </span>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="border-t border-[#dfd2c1] bg-[#efe5d8]/50 px-6 py-5">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[#6b5850]">Subtotal</span>
                  <span className="font-serif text-xl text-[#29221f]">
                    {formatPrice(subtotal)}
                  </span>
                </div>
                <p className="mt-1 text-xs text-[#6b5850]">
                  Pickup or local delivery calculated at checkout.
                </p>
                <div className="mt-5 grid grid-cols-1 gap-2.5">
                  <Link
                    href="/order"
                    onClick={closeDrawer}
                    className="inline-flex w-full items-center justify-center gap-2 bg-[#4a3027] px-6 py-3.5 text-xs font-medium uppercase tracking-[0.16em] text-[#f8f3ea] transition-colors hover:bg-[#37221b]"
                  >
                    Proceed to Order <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <button
                    type="button"
                    onClick={closeDrawer}
                    className="w-full py-2 text-center text-xs font-medium uppercase tracking-[0.14em] text-[#6b5850] transition-colors hover:text-[#29221f] cursor-pointer"
                  >
                    Continue Browsing
                  </button>
                </div>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
