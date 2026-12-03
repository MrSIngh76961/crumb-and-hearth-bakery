"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import { CartItem, Product } from "@/types/bakery";
import { useToast } from "./ToastContext";

const STORAGE_KEY = "crumb-and-hearth-cart-v1";
export const FREE_DELIVERY_THRESHOLD = 55;
export const STANDARD_DELIVERY_FEE = 7.5;
const EMPTY_CART: CartItem[] = [];

interface CartContextValue {
  items: CartItem[];
  isDrawerOpen: boolean;
  isHydrated: boolean;
  itemCount: number;
  subtotal: number;
  openDrawer: () => void;
  closeDrawer: () => void;
  toggleDrawer: () => void;
  addItem: (product: Product, quantity?: number) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

let cachedRaw: string | null = null;
let cachedItems: CartItem[] = EMPTY_CART;
const listeners = new Set<() => void>();

function emitCartChange() {
  listeners.forEach((listener) => listener());
}

function subscribeCart(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function getCartSnapshot(): CartItem[] {
  if (typeof window === "undefined") return EMPTY_CART;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedItems;
    cachedRaw = raw;
    if (!raw) {
      cachedItems = EMPTY_CART;
      return cachedItems;
    }
    const parsed = JSON.parse(raw) as CartItem[];
    cachedItems = Array.isArray(parsed) ? parsed : EMPTY_CART;
    return cachedItems;
  } catch {
    return EMPTY_CART;
  }
}

function getCartServerSnapshot(): CartItem[] {
  return EMPTY_CART;
}

function writeCartStorage(next: CartItem[]) {
  try {
    const serialized = JSON.stringify(next);
    cachedRaw = serialized;
    cachedItems = next;
    window.localStorage.setItem(STORAGE_KEY, serialized);
  } catch {
    cachedItems = next;
  }
  emitCartChange();
}

const emptySubscribe = () => () => {};

export function CartProvider({ children }: { children: React.ReactNode }) {
  const items = useSyncExternalStore(
    subscribeCart,
    getCartSnapshot,
    getCartServerSnapshot
  );
  const isHydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const { showToast } = useToast();

  const openDrawer = useCallback(() => setIsDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), []);
  const toggleDrawer = useCallback(() => setIsDrawerOpen((prev) => !prev), []);

  const addItem = useCallback(
    (product: Product, quantity = 1) => {
      if (product.availability === "Sold Out") {
        showToast({
          title: "Currently sold out",
          description: `${product.name} is out of stock for today.`,
          variant: "error",
        });
        return;
      }

      const current = getCartSnapshot();
      const existing = current.find((i) => i.product.id === product.id);
      const next = existing
        ? current.map((i) =>
            i.product.id === product.id
              ? { ...i, quantity: i.quantity + quantity }
              : i
          )
        : [...current, { product, quantity }];

      writeCartStorage(next);

      showToast({
        title: "Added to your basket",
        description: `${quantity} × ${product.name}`,
        variant: "success",
      });
    },
    [showToast]
  );

  const removeItem = useCallback(
    (productId: string) => {
      const current = getCartSnapshot();
      const target = current.find((i) => i.product.id === productId);
      if (target) {
        showToast({
          title: "Removed from basket",
          description: target.product.name,
          variant: "info",
        });
      }
      writeCartStorage(current.filter((i) => i.product.id !== productId));
    },
    [showToast]
  );

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    const current = getCartSnapshot();
    const next =
      quantity <= 0
        ? current.filter((i) => i.product.id !== productId)
        : current.map((i) =>
            i.product.id === productId ? { ...i, quantity } : i
          );
    writeCartStorage(next);
  }, []);

  const clearCart = useCallback(() => {
    writeCartStorage(EMPTY_CART);
  }, []);

  const itemCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const subtotal = useMemo(
    () =>
      items.reduce(
        (sum, item) => sum + item.product.price * item.quantity,
        0
      ),
    [items]
  );

  const value = useMemo(
    () => ({
      items,
      isDrawerOpen,
      isHydrated,
      itemCount,
      subtotal,
      openDrawer,
      closeDrawer,
      toggleDrawer,
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
    }),
    [
      items,
      isDrawerOpen,
      isHydrated,
      itemCount,
      subtotal,
      openDrawer,
      closeDrawer,
      toggleDrawer,
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return ctx;
}
