"use client";

import React from "react";
import { ToastProvider } from "@/context/ToastContext";
import { CartProvider } from "@/context/CartContext";
import { BakeryStoreProvider } from "@/context/BakeryStoreContext";
import { CartDrawer } from "@/components/cart/CartDrawer";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ToastProvider>
      <BakeryStoreProvider>
        <CartProvider>
          {children}
          <CartDrawer />
        </CartProvider>
      </BakeryStoreProvider>
    </ToastProvider>
  );
}
