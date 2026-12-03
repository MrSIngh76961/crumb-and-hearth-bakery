"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  Gift,
  Leaf,
  Mail,
  MapPin,
  Minus,
  Pencil,
  Phone,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Store,
  Trash2,
  Truck,
  User,
  Wheat,
} from "lucide-react";
import { PRODUCT_CATEGORIES, PRODUCTS } from "@/data/products";
import { LOCATIONS } from "@/data/locations";
import {
  FREE_DELIVERY_THRESHOLD,
  STANDARD_DELIVERY_FEE,
  useCart,
} from "@/context/CartContext";
import { useToast } from "@/context/ToastContext";
import { useBakeryStore } from "@/context/BakeryStoreContext";
import { FulfillmentType, ProductCategory } from "@/types/bakery";
import { cn, formatPrice } from "@/lib/format";
import { FormInput } from "@/components/common/FormInput";

interface CheckoutErrors {
  fullName?: string;
  email?: string;
  phone?: string;
  street?: string;
  city?: string;
  postalCode?: string;
  scheduledDate?: string;
  scheduledTime?: string;
}

const TIME_SLOTS = [
  "7:30 AM – 8:30 AM",
  "8:30 AM – 9:30 AM",
  "10:00 AM – 11:00 AM",
  "11:30 AM – 1:00 PM",
  "1:30 PM – 3:00 PM",
  "3:30 PM – 5:00 PM",
];

const HERO_BENEFITS = [
  { icon: ShoppingBag, label: "Freshly Baked" },
  { icon: MapPin, label: "Easy Pickup" },
  { icon: Truck, label: "Local Delivery" },
  { icon: ShieldCheck, label: "Secure Checkout" },
];

function getDefaultDate(): string {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  return tomorrow.toISOString().split("T")[0];
}

export function OrderExperience() {
  const { customerLoggedIn, customer } = useBakeryStore();
  return (
    <OrderExperienceInner
      key={customerLoggedIn ? `auth-${customer.id}` : "guest"}
    />
  );
}

function OrderExperienceInner() {
  const { items, subtotal, addItem, updateQuantity, removeItem, clearCart } =
    useCart();
  const { showToast } = useToast();
  const {
    customerLoggedIn,
    customer,
    addresses,
    addSharedOrder,
    refreshFromServer,
  } = useBakeryStore();
  const notesWrapperRef = useRef<HTMLDivElement>(null);
  const [dbProductBySlug, setDbProductBySlug] = useState<Record<string, string>>({});
  const [dbLocationBySlug, setDbLocationBySlug] = useState<Record<string, string>>({});
  const [submittingOrder, setSubmittingOrder] = useState(false);

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const [prodRes, locRes] = await Promise.all([
          fetch("/api/v1/public/products"),
          fetch("/api/v1/public/locations"),
        ]);
        if (!active) return;
        if (prodRes.ok) {
          const data = await prodRes.json();
          const map: Record<string, string> = {};
          for (const p of data.products || []) {
            if (p.slug && p.id) map[p.slug] = p.id;
          }
          setDbProductBySlug(map);
        }
        if (locRes.ok) {
          const data = await locRes.json();
          const map: Record<string, string> = {};
          for (const l of data.locations || []) {
            if (l.slug && l.id) map[l.slug] = l.id;
          }
          setDbLocationBySlug(map);
        }
      } catch {
        // Fallback handled on submit
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const defaultAddr = addresses.find((a) => a.isDefault) ?? addresses[0];

  const [selectedCategory, setSelectedCategory] = useState<
    ProductCategory | "All"
  >("All");
  const [fulfillment, setFulfillment] = useState<FulfillmentType>("pickup");
  const [pickupLocationId, setPickupLocationId] = useState(LOCATIONS[0].id);

  // Delivery address (pre-filled when logged in, guest checkout remains open)
  const [street, setStreet] = useState(
    customerLoggedIn && defaultAddr ? defaultAddr.street : ""
  );
  const [apartment, setApartment] = useState(
    customerLoggedIn && defaultAddr?.apartment ? defaultAddr.apartment : ""
  );
  const [city, setCity] = useState(
    customerLoggedIn && defaultAddr ? defaultAddr.city : "New York"
  );
  const [postalCode, setPostalCode] = useState(
    customerLoggedIn && defaultAddr ? defaultAddr.postalCode : ""
  );

  // Schedule
  const [scheduledDate, setScheduledDate] = useState(getDefaultDate);
  const [scheduledTime, setScheduledTime] = useState(TIME_SLOTS[1]);

  // Customer info
  const [fullName, setFullName] = useState(
    customerLoggedIn ? `${customer.firstName} ${customer.lastName}` : ""
  );
  const [email, setEmail] = useState(customerLoggedIn ? customer.email : "");
  const [phone, setPhone] = useState(customerLoggedIn ? customer.phone : "");
  const [orderNotes, setOrderNotes] = useState("");

  const [errors, setErrors] = useState<CheckoutErrors>({});
  const [confirmedOrder, setConfirmedOrder] = useState<{
    orderNumber: string;
    total: number;
    fulfillment: FulfillmentType;
    locationName: string;
    scheduledDate: string;
    scheduledTime: string;
    customerName: string;
    customerEmail: string;
    itemCount: number;
  } | null>(null);

  const visibleProducts = useMemo(() => {
    if (selectedCategory === "All") return PRODUCTS;
    return PRODUCTS.filter((p) => p.category === selectedCategory);
  }, [selectedCategory]);

  const deliveryFee =
    fulfillment === "pickup" || items.length === 0
      ? 0
      : subtotal >= FREE_DELIVERY_THRESHOLD
        ? 0
        : STANDARD_DELIVERY_FEE;

  const total = subtotal + deliveryFee;

  const validate = (): boolean => {
    const next: CheckoutErrors = {};
    if (!fullName.trim() || fullName.trim().length < 2) {
      next.fullName = "Please enter your full name.";
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = "Please enter a valid email address.";
    }
    if (!phone.trim() || phone.trim().length < 7) {
      next.phone = "Please enter a valid phone number.";
    }
    if (!scheduledDate) {
      next.scheduledDate = "Please choose a date.";
    }
    if (!scheduledTime) {
      next.scheduledTime = "Please choose a time window.";
    }
    if (fulfillment === "delivery") {
      if (!street.trim()) next.street = "Street address is required.";
      if (!city.trim()) next.city = "City is required.";
      if (!postalCode.trim()) next.postalCode = "Postal code is required.";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) {
      showToast({
        title: "Your basket is empty",
        description: "Add at least one bakery item before placing an order.",
        variant: "error",
      });
      return;
    }

    if (!validate()) {
      showToast({
        title: "Please check your details",
        description: "Some required checkout fields need your attention.",
        variant: "error",
      });
      return;
    }

    const chosenLocation =
      LOCATIONS.find((l) => l.id === pickupLocationId) ?? LOCATIONS[0];
    const count = items.reduce((sum, i) => sum + i.quantity, 0);

    setSubmittingOrder(true);
    try {
      const res = await fetch("/api/v1/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          locationId: dbLocationBySlug[chosenLocation.id] || undefined,
          fulfillmentType: fulfillment === "pickup" ? "PICKUP" : "DELIVERY",
          customerName: fullName.trim(),
          customerEmail: email.trim(),
          customerPhone: phone.trim(),
          scheduledDate,
          scheduledTime,
          specialInstructions: orderNotes.trim() || undefined,
          deliveryAddress:
            fulfillment === "delivery"
              ? {
                  streetLine1: street.trim(),
                  streetLine2: apartment.trim() || undefined,
                  city: city.trim(),
                  state: "MH",
                  postalCode: postalCode.trim(),
                }
              : undefined,
          items: items.map((i) => ({
            productId: dbProductBySlug[i.product.slug] || i.product.id,
            quantity: i.quantity,
          })),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        showToast({
          title: "Order could not be placed",
          description: data?.error?.message || "Please verify item availability.",
          variant: "error",
        });
        return;
      }

      const created = data.order;
      const orderNumber = created.orderNumber as string;
      const totalInr = (created.totalMinor as number) / 100;

      addSharedOrder({
        id: created.id,
        orderNumber,
        customerId: customerLoggedIn ? customer.id : "guest",
        customerName: fullName.trim(),
        customerEmail: email.trim(),
        customerPhone: phone.trim(),
        orderType: fulfillment === "pickup" ? "Pickup" : "Delivery",
        pickupLocation:
          fulfillment === "pickup"
            ? `${created.location?.name || chosenLocation.name} · ${chosenLocation.address}`
            : undefined,
        deliveryAddress:
          fulfillment === "delivery"
            ? `${street}, ${apartment ? `${apartment}, ` : ""}${city} ${postalCode}`
            : undefined,
        receivedTime: "Just now",
        requiredTime: scheduledTime,
        scheduledDate,
        dateGroup: "Today",
        priority: "Normal",
        items: items.map((i) => ({
          productId: i.product.id,
          name: i.product.name,
          image: i.product.image,
          quantity: i.quantity,
          price: i.product.price,
        })),
        subtotal: (created.subtotalMinor as number) / 100,
        deliveryFee: (created.deliveryFeeMinor as number) / 100,
        total: totalInr,
        status: "New",
        specialInstructions: orderNotes.trim() || undefined,
        paymentMethod: "INR (Local Phase 1)",
      });

      if (customerLoggedIn) {
        void refreshFromServer();
      }

      setConfirmedOrder({
        orderNumber,
        total: totalInr,
        fulfillment,
        locationName: created.location?.name || chosenLocation.name,
        scheduledDate,
        scheduledTime,
        customerName: fullName.trim(),
        customerEmail: email.trim(),
        itemCount: count,
      });

      clearCart();
      showToast({
        title: "Order placed",
        description: `Reference ${orderNumber} saved to database.`,
        variant: "success",
      });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      showToast({
        title: "Network error",
        description: "Unable to place order right now.",
        variant: "error",
      });
    } finally {
      setSubmittingOrder(false);
    }
  };

  const scrollToGiftNote = () => {
    notesWrapperRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
    const textarea = notesWrapperRef.current?.querySelector("textarea");
    textarea?.focus();
  };

  return (
    <div className="bg-[#f8f3ea] text-[#29221f]" aria-busy={submittingOrder}>
      {/* 1. Full-Width Premium Bakery Hero */}
      <section className="relative overflow-hidden bg-[#29221f]">
        <div className="relative min-h-[340px] w-full sm:min-h-[380px]">
          <Image
            src="https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=1600&q=85"
            alt="Golden flaky croissants and coffee at Crumb & Hearth"
            fill
            priority
            sizes="100vw"
            className="object-cover object-center"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#29221f]/95 via-[#29221f]/75 to-[#29221f]/30"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#29221f]/80 via-transparent to-[#29221f]/35"
          />

          <div className="relative z-10 mx-auto flex min-h-[340px] max-w-7xl flex-col justify-center px-5 pb-16 pt-12 sm:min-h-[380px] sm:px-8">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: "easeOut" }}
              className="max-w-xl"
            >
              <div className="flex items-center gap-3">
                <span className="h-[1px] w-8 bg-[#c7855a]/70" />
                <span className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#c7855a]">
                  Pickup &amp; Local Delivery
                </span>
                <span className="h-[1px] w-8 bg-[#c7855a]/70" />
              </div>

              <h1 className="mt-3 font-serif text-4xl leading-[1.1] text-[#f8f3ea] sm:text-5xl lg:text-[3.5rem]">
                Order From <br />
                the <span className="text-[#c7855a]">Bakehouse</span>
              </h1>

              <p className="mt-3.5 max-w-md text-sm leading-relaxed text-[#efe5d8]/85 sm:text-base">
                Reserve warm loaves for counter pickup at either of our
                locations or schedule local delivery.
              </p>

              {/* 4 Ordering Benefits */}
              <div className="mt-7 flex flex-wrap items-center gap-6">
                {HERO_BENEFITS.map(({ icon: Icon, label }) => (
                  <div key={label} className="flex items-center gap-2">
                    <Icon className="h-4 w-4 text-[#c7855a]" />
                    <span className="text-xs font-medium text-[#efe5d8]/90">
                      {label}
                    </span>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Curved Bottom Wave */}
          <svg
            aria-hidden="true"
            viewBox="0 0 1440 70"
            preserveAspectRatio="none"
            className="pointer-events-none absolute -bottom-px left-0 z-10 h-8 w-full fill-[#f8f3ea] sm:h-12"
          >
            <path d="M0,28 C320,72 720,0 1120,42 C1280,58 1380,48 1440,36 L1440,70 L0,70 Z" />
          </svg>
        </div>
      </section>

      {/* Confirmation Screen OR Main Two-Column Ordering Experience */}
      {confirmedOrder ? (
        <section className="mx-auto max-w-3xl px-5 py-16 sm:px-8 sm:py-24">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl border border-[#dfd2c1] bg-[#fcf9f3] p-8 text-center shadow-[0_16px_45px_rgba(74,48,39,0.1)] sm:p-12"
          >
            <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full border border-[#dfd2c1] bg-[#efe5d8] text-[#c7855a]">
              <CheckCircle2 className="h-7 w-7" />
            </div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#c7855a]">
              Simulated Order Confirmation
            </p>
            <h2 className="mt-2 font-serif text-3xl text-[#29221f] sm:text-4xl">
              Thank You, {confirmedOrder.customerName}
            </h2>
            <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-[#6b5850]">
              Your mock order{" "}
              <span className="font-semibold text-[#29221f]">
                {confirmedOrder.orderNumber}
              </span>{" "}
              has been recorded in this frontend preview. No real payment was
              processed.
            </p>

            <dl className="mx-auto mt-8 grid max-w-xl grid-cols-1 gap-4 border-y border-[#dfd2c1] py-6 text-left text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs uppercase tracking-[0.14em] text-[#6b5850]">
                  Fulfillment
                </dt>
                <dd className="mt-1 font-medium text-[#29221f]">
                  {confirmedOrder.fulfillment === "pickup"
                    ? `Bakery Pickup · ${confirmedOrder.locationName}`
                    : "Local Courier Delivery"}
                </dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-[0.14em] text-[#6b5850]">
                  Scheduled Window
                </dt>
                <dd className="mt-1 font-medium text-[#29221f]">
                  {confirmedOrder.scheduledDate} ·{" "}
                  {confirmedOrder.scheduledTime}
                </dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-[0.14em] text-[#6b5850]">
                  Items
                </dt>
                <dd className="mt-1 font-medium text-[#29221f]">
                  {confirmedOrder.itemCount} artisan{" "}
                  {confirmedOrder.itemCount === 1 ? "item" : "items"}
                </dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-[0.14em] text-[#6b5850]">
                  Simulated Total
                </dt>
                <dd className="mt-1 font-serif text-xl text-[#4a3027]">
                  {formatPrice(confirmedOrder.total)}
                </dd>
              </div>
            </dl>

            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <button
                type="button"
                onClick={() => setConfirmedOrder(null)}
                className="rounded-full bg-[#4a3027] px-7 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#f8f3ea] transition-colors hover:bg-[#c7855a] cursor-pointer"
              >
                Start Another Order
              </button>
              <Link
                href="/menu"
                className="rounded-full border border-[#4a3027] px-7 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#4a3027] transition-colors hover:bg-[#4a3027] hover:text-[#f8f3ea]"
              >
                Return to Menu
              </Link>
            </div>
          </motion.div>
        </section>
      ) : (
        <section className="mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:py-16">
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
            {/* LEFT COLUMN: 3 Numbered Panels */}
            <div className="space-y-8 lg:col-span-7">
              {/* PANEL 1: Add to Your Order */}
              <div className="rounded-2xl border border-[#dfd2c1] bg-[#fcf9f3] p-6 shadow-[0_8px_28px_rgba(74,48,39,0.05)] sm:p-8">
                <div className="flex flex-col justify-between gap-4 border-b border-[#dfd2c1] pb-5 sm:flex-row sm:items-center">
                  <div className="flex items-start gap-3.5">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#4a3027] font-serif text-sm font-semibold text-[#f8f3ea]">
                      1
                    </span>
                    <div>
                      <h2 className="font-serif text-2xl text-[#29221f]">
                        Add to Your Order
                      </h2>
                      <p className="text-xs text-[#6b5850]">
                        Choose from our freshly baked selections.
                      </p>
                    </div>
                  </div>
                  <Link
                    href="/menu"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#4a3027] transition-colors hover:text-[#c7855a]"
                  >
                    <span>View Full Menu</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>

                {/* Pill Category Tabs */}
                <div className="mt-5 flex flex-wrap gap-2">
                  {(["All", ...PRODUCT_CATEGORIES] as const).map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className={cn(
                        "rounded-lg border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                        selectedCategory === cat
                          ? "border-[#4a3027] bg-[#4a3027] text-[#f8f3ea]"
                          : "border-[#dfd2c1] bg-[#f8f3ea] text-[#4a3027] hover:border-[#c7855a] hover:bg-[#efe5d8]"
                      )}
                    >
                      {cat === "All" ? "All Items" : cat}
                    </button>
                  ))}
                </div>

                {/* Product List */}
                <div className="mt-5 max-h-[430px] divide-y divide-[#dfd2c1] overflow-y-auto pr-1">
                  {visibleProducts.map((product) => {
                    const inCart = items.find(
                      (i) => i.product.id === product.id
                    );
                    const isSoldOut = product.availability === "Sold Out";

                    return (
                      <div
                        key={product.id}
                        className="flex flex-wrap items-center justify-between gap-4 py-4 sm:flex-nowrap"
                      >
                        <div className="flex min-w-0 items-center gap-4">
                          <div className="relative h-16 w-20 shrink-0 overflow-hidden rounded-xl border border-[#dfd2c1] bg-[#efe5d8]">
                            <Image
                              src={product.image}
                              alt={product.alt}
                              fill
                              sizes="80px"
                              className="object-cover"
                            />
                          </div>
                          <div className="min-w-0">
                            <h3 className="truncate font-serif text-base font-semibold text-[#29221f]">
                              {product.name}
                            </h3>
                            <p className="mt-0.5 line-clamp-1 text-xs text-[#6b5850]">
                              {product.shortDescription}
                            </p>
                            <p className="mt-1 text-xs font-semibold text-[#4a3027]">
                              {formatPrice(product.price)}{" "}
                              <span className="font-normal text-[#6b5850]">
                                · {product.weightOrSize}
                              </span>
                            </p>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-2.5">
                          {inCart ? (
                            <>
                              <div className="inline-flex items-center rounded-lg border border-[#dfd2c1] bg-white">
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateQuantity(
                                      product.id,
                                      inCart.quantity - 1
                                    )
                                  }
                                  aria-label={`Decrease ${product.name}`}
                                  className="px-2.5 py-1.5 text-[#4a3027] hover:bg-[#efe5d8] cursor-pointer"
                                >
                                  <Minus className="h-3 w-3" />
                                </button>
                                <span className="min-w-7 text-center text-xs font-semibold text-[#29221f]">
                                  {inCart.quantity}
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateQuantity(
                                      product.id,
                                      inCart.quantity + 1
                                    )
                                  }
                                  aria-label={`Increase ${product.name}`}
                                  className="px-2.5 py-1.5 text-[#4a3027] hover:bg-[#efe5d8] cursor-pointer"
                                >
                                  <Plus className="h-3 w-3" />
                                </button>
                              </div>
                              <button
                                type="button"
                                onClick={() => removeItem(product.id)}
                                aria-label={`Remove ${product.name}`}
                                className="p-1.5 text-[#6b5850]/70 transition-colors hover:text-[#b44332] cursor-pointer"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              disabled={isSoldOut}
                              onClick={() => addItem(product, 1)}
                              className="rounded-lg border border-[#4a3027] bg-[#f8f3ea] px-4 py-1.5 text-xs font-semibold text-[#4a3027] transition-colors hover:bg-[#4a3027] hover:text-[#f8f3ea] disabled:opacity-40 cursor-pointer"
                            >
                              {isSoldOut ? "Sold Out" : "+ Add"}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Checkout Form wrapping Panels 2 & 3 */}
              <form
                id="checkout-form"
                onSubmit={handlePlaceOrder}
                noValidate
                className="space-y-8"
              >
                {/* PANEL 2: Fulfillment Method */}
                <div className="rounded-2xl border border-[#dfd2c1] bg-[#fcf9f3] p-6 shadow-[0_8px_28px_rgba(74,48,39,0.05)] sm:p-8">
                  <div className="flex items-start gap-3.5 border-b border-[#dfd2c1] pb-5">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#4a3027] font-serif text-sm font-semibold text-[#f8f3ea]">
                      2
                    </span>
                    <div>
                      <h2 className="font-serif text-2xl text-[#29221f]">
                        Fulfillment Method
                      </h2>
                      <p className="text-xs text-[#6b5850]">
                        How would you like to receive your order?
                      </p>
                    </div>
                  </div>

                  {/* Pickup vs Delivery Cards */}
                  <div className="mt-6 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() => setFulfillment("pickup")}
                      className={cn(
                        "flex items-center justify-between gap-3 rounded-xl border p-4 text-left transition-all cursor-pointer",
                        fulfillment === "pickup"
                          ? "border-[#c7855a] bg-[#efe5d8]/80 shadow-sm"
                          : "border-[#dfd2c1] bg-[#f8f3ea] hover:border-[#c7855a]/70"
                      )}
                    >
                      <div className="flex items-center gap-3">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#f8f3ea] text-[#c7855a]">
                          <Store className="h-5 w-5" />
                        </span>
                        <div>
                          <p className="text-sm font-semibold text-[#29221f]">
                            Bakery Pickup
                          </p>
                          <p className="text-[11px] text-[#6b5850]">
                            Complimentary · Ready at bakehouse
                          </p>
                        </div>
                      </div>
                      <span
                        className={cn(
                          "flex h-4 w-4 shrink-0 items-center justify-center rounded-full border",
                          fulfillment === "pickup"
                            ? "border-[#4a3027]"
                            : "border-[#cbbba8]"
                        )}
                      >
                        {fulfillment === "pickup" && (
                          <span className="h-2 w-2 rounded-full bg-[#4a3027]" />
                        )}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setFulfillment("delivery")}
                      className={cn(
                        "flex items-center justify-between gap-3 rounded-xl border p-4 text-left transition-all cursor-pointer",
                        fulfillment === "delivery"
                          ? "border-[#c7855a] bg-[#efe5d8]/80 shadow-sm"
                          : "border-[#dfd2c1] bg-[#f8f3ea] hover:border-[#c7855a]/70"
                      )}
                    >
                      <div className="flex items-center gap-3">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#f8f3ea] text-[#c7855a]">
                          <Truck className="h-5 w-5" />
                        </span>
                        <div>
                          <p className="text-sm font-semibold text-[#29221f]">
                            Home Delivery
                          </p>
                          <p className="text-[11px] text-[#6b5850]">
                            {formatPrice(STANDARD_DELIVERY_FEE)} · Free over{" "}
                            {formatPrice(FREE_DELIVERY_THRESHOLD)}
                          </p>
                        </div>
                      </div>
                      <span
                        className={cn(
                          "flex h-4 w-4 shrink-0 items-center justify-center rounded-full border",
                          fulfillment === "delivery"
                            ? "border-[#4a3027]"
                            : "border-[#cbbba8]"
                        )}
                      >
                        {fulfillment === "delivery" && (
                          <span className="h-2 w-2 rounded-full bg-[#4a3027]" />
                        )}
                      </span>
                    </button>
                  </div>

                  {/* Location Selector OR Delivery Address */}
                  {fulfillment === "pickup" ? (
                    <div className="mt-6">
                      <p className="mb-2.5 text-xs font-semibold text-[#29221f]">
                        Select Pickup Bakehouse{" "}
                        <span className="text-[#c7855a]">*</span>
                      </p>
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        {LOCATIONS.map((loc) => (
                          <label
                            key={loc.id}
                            className={cn(
                              "flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition-colors",
                              pickupLocationId === loc.id
                                ? "border-[#c7855a] bg-[#efe5d8]/70"
                                : "border-[#dfd2c1] bg-[#f8f3ea] hover:border-[#c7855a]/70"
                            )}
                          >
                            <input
                              type="radio"
                              name="pickupLocation"
                              value={loc.id}
                              checked={pickupLocationId === loc.id}
                              onChange={() => setPickupLocationId(loc.id)}
                              className="mt-1 accent-[#4a3027]"
                            />
                            <div>
                              <p className="flex items-center gap-1.5 text-sm font-semibold text-[#29221f]">
                                <MapPin className="h-3.5 w-3.5 text-[#c7855a]" />
                                {loc.name}
                              </p>
                              <p className="mt-0.5 text-[11px] text-[#6b5850]">
                                {loc.address}, {loc.cityStateZip}
                              </p>
                            </div>
                          </label>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="mt-6 space-y-4">
                      <p className="text-xs font-semibold text-[#29221f]">
                        Delivery Address{" "}
                        <span className="text-[#c7855a]">*</span>
                      </p>
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <FormInput
                          id="delivery-street"
                          label="Street Address"
                          required
                          placeholder="124 Mercer Street"
                          value={street}
                          onChange={(e) => {
                            setStreet(e.target.value);
                            if (errors.street)
                              setErrors({ ...errors, street: undefined });
                          }}
                          error={errors.street}
                          className="sm:col-span-2"
                        />
                        <FormInput
                          id="delivery-apt"
                          label="Apt / Suite"
                          placeholder="4B"
                          value={apartment}
                          onChange={(e) => setApartment(e.target.value)}
                        />
                      </div>
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <FormInput
                          id="delivery-city"
                          label="City"
                          required
                          value={city}
                          onChange={(e) => {
                            setCity(e.target.value);
                            if (errors.city)
                              setErrors({ ...errors, city: undefined });
                          }}
                          error={errors.city}
                        />
                        <FormInput
                          id="delivery-zip"
                          label="Postal Code"
                          required
                          placeholder="10012"
                          value={postalCode}
                          onChange={(e) => {
                            setPostalCode(e.target.value);
                            if (errors.postalCode)
                              setErrors({ ...errors, postalCode: undefined });
                          }}
                          error={errors.postalCode}
                        />
                      </div>
                    </div>
                  )}

                  {/* Date & Time Window */}
                  <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="order-date"
                        className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#29221f]"
                      >
                        <Calendar className="h-3.5 w-3.5 text-[#c7855a]" />
                        {fulfillment === "pickup"
                          ? "Pickup Date"
                          : "Delivery Date"}
                        <span className="text-[#c7855a]">*</span>
                      </label>
                      <input
                        id="order-date"
                        type="date"
                        min={new Date().toISOString().split("T")[0]}
                        value={scheduledDate}
                        onChange={(e) => setScheduledDate(e.target.value)}
                        className="w-full rounded-xl border border-[#dfd2c1] bg-[#f8f3ea] px-4 py-2.5 text-sm text-[#29221f] focus:border-[#4a3027] focus:bg-white focus:outline-none"
                      />
                      {errors.scheduledDate && (
                        <p className="mt-1 text-xs text-[#b44332]">
                          {errors.scheduledDate}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="order-time"
                        className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#29221f]"
                      >
                        <Clock className="h-3.5 w-3.5 text-[#c7855a]" />
                        Preferred Window{" "}
                        <span className="text-[#c7855a]">*</span>
                      </label>
                      <select
                        id="order-time"
                        value={scheduledTime}
                        onChange={(e) => setScheduledTime(e.target.value)}
                        className="w-full rounded-xl border border-[#dfd2c1] bg-[#f8f3ea] px-4 py-2.5 text-sm text-[#29221f] focus:border-[#4a3027] focus:bg-white focus:outline-none"
                      >
                        {TIME_SLOTS.map((slot) => (
                          <option key={slot} value={slot}>
                            {slot}
                          </option>
                        ))}
                      </select>
                      {errors.scheduledTime && (
                        <p className="mt-1 text-xs text-[#b44332]">
                          {errors.scheduledTime}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* PANEL 3: Your Details */}
                <div className="rounded-2xl border border-[#dfd2c1] bg-[#fcf9f3] p-6 shadow-[0_8px_28px_rgba(74,48,39,0.05)] sm:p-8">
                  <div className="flex items-start gap-3.5 border-b border-[#dfd2c1] pb-5">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#4a3027] font-serif text-sm font-semibold text-[#f8f3ea]">
                      3
                    </span>
                    <div>
                      <h2 className="font-serif text-2xl text-[#29221f]">
                        Your Details
                      </h2>
                      <p className="text-xs text-[#6b5850]">
                        Let us know who is placing the order.
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 space-y-4">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="customer-name"
                          className="mb-1.5 block text-xs font-semibold text-[#29221f]"
                        >
                          Full Name <span className="text-[#c7855a]">*</span>
                        </label>
                        <div className="relative">
                          <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6b5850]" />
                          <input
                            id="customer-name"
                            type="text"
                            placeholder="Claire Beaumont"
                            value={fullName}
                            onChange={(e) => {
                              setFullName(e.target.value);
                              if (errors.fullName)
                                setErrors({ ...errors, fullName: undefined });
                            }}
                            className="w-full rounded-xl border border-[#dfd2c1] bg-[#f8f3ea] py-2.5 pl-10 pr-4 text-sm text-[#29221f] placeholder:text-[#6b5850]/60 focus:border-[#4a3027] focus:bg-white focus:outline-none"
                          />
                        </div>
                        {errors.fullName && (
                          <p className="mt-1 text-xs text-[#b44332]">
                            {errors.fullName}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="customer-phone"
                          className="mb-1.5 block text-xs font-semibold text-[#29221f]"
                        >
                          Phone Number <span className="text-[#c7855a]">*</span>
                        </label>
                        <div className="relative">
                          <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6b5850]" />
                          <input
                            id="customer-phone"
                            type="tel"
                            placeholder="+1 (212) 555-0190"
                            value={phone}
                            onChange={(e) => {
                              setPhone(e.target.value);
                              if (errors.phone)
                                setErrors({ ...errors, phone: undefined });
                            }}
                            className="w-full rounded-xl border border-[#dfd2c1] bg-[#f8f3ea] py-2.5 pl-10 pr-4 text-sm text-[#29221f] placeholder:text-[#6b5850]/60 focus:border-[#4a3027] focus:bg-white focus:outline-none"
                          />
                        </div>
                        {errors.phone && (
                          <p className="mt-1 text-xs text-[#b44332]">
                            {errors.phone}
                          </p>
                        )}
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="customer-email"
                        className="mb-1.5 block text-xs font-semibold text-[#29221f]"
                      >
                        Email for Receipt{" "}
                        <span className="text-[#c7855a]">*</span>
                      </label>
                      <div className="relative">
                        <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6b5850]" />
                        <input
                          id="customer-email"
                          type="email"
                          placeholder="claire@example.com"
                          value={email}
                          onChange={(e) => {
                            setEmail(e.target.value);
                            if (errors.email)
                              setErrors({ ...errors, email: undefined });
                          }}
                          className="w-full rounded-xl border border-[#dfd2c1] bg-[#f8f3ea] py-2.5 pl-10 pr-4 text-sm text-[#29221f] placeholder:text-[#6b5850]/60 focus:border-[#4a3027] focus:bg-white focus:outline-none"
                        />
                      </div>
                      {errors.email && (
                        <p className="mt-1 text-xs text-[#b44332]">
                          {errors.email}
                        </p>
                      )}
                    </div>

                    <div ref={notesWrapperRef}>
                      <label
                        htmlFor="order-notes"
                        className="mb-1.5 block text-xs font-semibold text-[#29221f]"
                      >
                        Gift Note or Baking Instructions (Optional)
                      </label>
                      <div className="relative">
                        <Pencil className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-[#6b5850]" />
                        <textarea
                          id="order-notes"
                          rows={3}
                          placeholder="Slice sourdough loaf, or include a handwritten card..."
                          value={orderNotes}
                          onChange={(e) => setOrderNotes(e.target.value)}
                          className="w-full rounded-xl border border-[#dfd2c1] bg-[#f8f3ea] py-2.5 pl-10 pr-4 text-sm text-[#29221f] placeholder:text-[#6b5850]/60 focus:border-[#4a3027] focus:bg-white focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </form>
            </div>

            {/* RIGHT COLUMN: Dark Chocolate Order Summary + Gift Promotion Card */}
            <aside className="space-y-6 lg:sticky lg:top-24 lg:col-span-5">
              {/* Dark Chocolate Order Summary Card */}
              <div className="rounded-2xl bg-[#3f2820] p-6 text-[#f8f3ea] shadow-[0_18px_45px_rgba(41,34,31,0.22)] sm:p-7">
                <div className="flex items-center gap-3">
                  <h2 className="font-serif text-2xl text-[#f8f3ea]">
                    Order Summary
                  </h2>
                  <span className="h-[1px] flex-1 bg-[#c7855a]/40" />
                </div>

                {items.length === 0 ? (
                  <div className="relative my-6 overflow-hidden rounded-xl border border-[#c7855a]/45 bg-[#2d1c16] px-5 py-9 text-center">
                    <Image
                      src="/order-summary-bg.jpg"
                      alt="Warm artisan bakery table with sourdough, wheat, and flour bowl"
                      fill
                      sizes="(max-width: 1024px) 100vw, 420px"
                      className="object-cover object-center"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-b from-[#29221f]/75 via-[#29221f]/65 to-[#29221f]/80"
                    />
                    <div className="relative z-10 flex flex-col items-center">
                      <ShoppingBag className="h-7 w-7 text-[#c7855a]" />
                      <p className="mt-3 font-serif text-xl text-[#f8f3ea]">
                        Your basket is empty
                      </p>
                      <p className="mt-1 text-xs text-[#efe5d8]/85">
                        Add loaves or pastries from Step 1 to begin.
                      </p>
                      <div className="mt-4 flex items-center gap-3">
                        <span className="h-[1px] w-10 bg-[#c7855a]/65" />
                        <Wheat className="h-3.5 w-3.5 text-[#c7855a]" />
                        <span className="h-[1px] w-10 bg-[#c7855a]/65" />
                      </div>
                    </div>
                  </div>
                ) : (
                  <ul className="my-5 divide-y divide-[#efe5d8]/15 border-b border-[#efe5d8]/15">
                    {items.map(({ product, quantity }) => (
                      <li
                        key={product.id}
                        className="flex items-center justify-between gap-3 py-3"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="relative h-11 w-14 shrink-0 overflow-hidden rounded-lg border border-[#efe5d8]/15">
                            <Image
                              src={product.image}
                              alt={product.alt}
                              fill
                              sizes="56px"
                              className="object-cover"
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-[#f8f3ea]">
                              {product.name}
                            </p>
                            <p className="text-xs text-[#c7855a]">
                              × {quantity}
                            </p>
                          </div>
                        </div>
                        <span className="shrink-0 text-sm font-medium text-[#f8f3ea]">
                          {formatPrice(product.price * quantity)}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}

                <dl className="space-y-2 text-sm">
                  <div className="flex justify-between text-[#efe5d8]/80">
                    <dt>Subtotal</dt>
                    <dd className="text-[#f8f3ea]">{formatPrice(subtotal)}</dd>
                  </div>
                  <div className="flex justify-between text-[#efe5d8]/80">
                    <dt>
                      {fulfillment === "pickup"
                        ? "Bakery Pickup"
                        : "Delivery (Local)"}
                    </dt>
                    <dd className="text-[#f8f3ea]">
                      {deliveryFee === 0
                        ? "Complimentary"
                        : formatPrice(deliveryFee)}
                    </dd>
                  </div>
                  <div className="flex items-baseline justify-between border-t border-[#efe5d8]/15 pt-3.5">
                    <dt className="font-serif text-lg text-[#f8f3ea]">Total</dt>
                    <dd className="font-serif text-3xl text-[#c7855a]">
                      {formatPrice(total)}
                    </dd>
                  </div>
                </dl>

                <button
                  type="submit"
                  form="checkout-form"
                  disabled={items.length === 0}
                  className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#c7855a] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#f8f3ea] transition-colors hover:bg-[#b57348] disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer"
                >
                  <span>Complete Simulated Order</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>

                {/* Trust Badges inside Dark Summary Card */}
                <div className="mt-5 grid grid-cols-3 gap-2 rounded-xl border border-[#efe5d8]/15 bg-[#2d1c16] p-3 text-center text-[10px] text-[#efe5d8]/80">
                  <div className="flex flex-col items-center gap-1">
                    <ShieldCheck className="h-4 w-4 text-[#c7855a]" />
                    <span>Secure Preview</span>
                  </div>
                  <div className="flex flex-col items-center gap-1 border-x border-[#efe5d8]/10">
                    <Truck className="h-4 w-4 text-[#c7855a]" />
                    <span>Fresh Delivery</span>
                  </div>
                  <div className="flex flex-col items-center gap-1">
                    <Leaf className="h-4 w-4 text-[#c7855a]" />
                    <span>Quality Assured</span>
                  </div>
                </div>
              </div>

              {/* Premium Gift Promotion Card */}
              <div className="group overflow-hidden rounded-2xl border border-[#dfd2c1] bg-[#fcf9f3] shadow-sm transition-all duration-300 hover:border-[#c7855a] hover:bg-[#efe5d8]/75">
                <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#efe5d8]">
                  <Image
                    src="https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=1200&q=85"
                    alt="Warm sliced artisan sourdough bread gift box"
                    fill
                    sizes="(max-width: 1024px) 100vw, 40vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <span className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-xl bg-[#c7855a] text-[#f8f3ea] shadow-md">
                    <Gift className="h-5 w-5" />
                  </span>
                </div>
                <div className="p-6">
                  <h3 className="font-serif text-2xl leading-tight text-[#29221f]">
                    Make It Extra Special
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#6b5850]">
                    Add a handwritten note, linen gift wrapping, or a custom
                    message to your order.
                  </p>
                  <button
                    type="button"
                    onClick={scrollToGiftNote}
                    className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#dfd2c1] bg-[#f8f3ea] px-5 py-2 text-xs font-semibold text-[#4a3027] transition-colors hover:border-[#4a3027] hover:bg-[#4a3027] hover:text-[#f8f3ea] cursor-pointer"
                  >
                    <span>Add a Gift Note</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </aside>
          </div>
        </section>
      )}
    </div>
  );
}
