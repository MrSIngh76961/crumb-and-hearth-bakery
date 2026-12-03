"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { LogOut, Menu, ShoppingBag, User, X } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useBakeryStore } from "@/context/BakeryStoreContext";
import { cn } from "@/lib/format";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/menu", label: "Menu" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
  { href: "/order", label: "Order" },
];

export function Header() {
  const pathname = usePathname();
  const { itemCount, openDrawer, isHydrated } = useCart();
  const { customerLoggedIn, customer, logoutCustomer } = useBakeryStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 w-full border-b transition-all duration-300",
        scrolled
          ? "border-[#dfd2c1] bg-[#f8f3ea]/95 backdrop-blur-md shadow-[0_4px_24px_rgba(41,34,31,0.05)]"
          : "border-[#dfd2c1]/80 bg-[#f8f3ea]/90 backdrop-blur-sm"
      )}
    >
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 sm:px-8">
        {/* Mobile Menu Trigger */}
        <div className="flex items-center lg:hidden">
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileOpen}
            className="p-2 -ml-2 text-[#29221f] transition-colors hover:text-[#c7855a] cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Left Navigation (Desktop) */}
        <nav aria-label="Primary Left" className="hidden lg:flex lg:items-center lg:gap-8">
          {NAV_LINKS.slice(0, 3).map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "relative py-1 text-xs font-medium uppercase tracking-[0.18em] transition-colors",
                  active
                    ? "text-[#4a3027]"
                    : "text-[#6b5850] hover:text-[#29221f]"
                )}
              >
                {link.label}
                {active && (
                  <span className="absolute inset-x-0 -bottom-0.5 h-[1.5px] bg-[#c7855a]" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Brand Wordmark */}
        <Link
          href="/"
          className="group flex flex-col items-center text-center"
        >
          <span className="font-serif text-2xl tracking-tight text-[#29221f] transition-colors group-hover:text-[#4a3027] sm:text-[1.7rem]">
            Crumb &amp; Hearth
          </span>
          <span className="hidden text-[9px] font-semibold uppercase tracking-[0.28em] text-[#c7855a] sm:block">
            Artisan Boulangerie
          </span>
        </Link>

        {/* Right Navigation & Cart */}
        <div className="flex items-center gap-6 lg:gap-8">
          <nav aria-label="Primary Right" className="hidden lg:flex lg:items-center lg:gap-8">
            {NAV_LINKS.slice(3).map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "relative py-1 text-xs font-medium uppercase tracking-[0.18em] transition-colors",
                    active
                      ? "text-[#4a3027]"
                      : "text-[#6b5850] hover:text-[#29221f]"
                  )}
                >
                  {link.label}
                  {active && (
                    <span className="absolute inset-x-0 -bottom-0.5 h-[1.5px] bg-[#c7855a]" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Account Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setAccountOpen((prev) => !prev)}
              aria-label="Customer account menu"
              className="flex h-9 w-9 items-center justify-center border border-[#dfd2c1] bg-[#efe5d8]/60 text-[#4a3027] transition-colors hover:border-[#4a3027] hover:bg-[#efe5d8] cursor-pointer"
            >
              {isHydrated && customerLoggedIn ? (
                <span className="font-serif text-xs font-semibold">
                  {customer.firstName.charAt(0)}
                </span>
              ) : (
                <User className="h-4 w-4" />
              )}
            </button>

            {accountOpen && (
              <div className="absolute right-0 top-full z-50 mt-2 w-48 border border-[#dfd2c1] bg-[#f8f3ea] p-1.5 shadow-xl">
                {customerLoggedIn ? (
                  <>
                    <div className="border-b border-[#dfd2c1] px-3 py-2">
                      <p className="text-xs font-semibold text-[#29221f]">
                        {customer.firstName} {customer.lastName}
                      </p>
                      <p className="truncate text-[10px] text-[#6b5850]">
                        {customer.email}
                      </p>
                    </div>
                    <Link
                      href="/account/dashboard"
                      onClick={() => setAccountOpen(false)}
                      className="block px-3 py-2 text-xs text-[#29221f] hover:bg-[#efe5d8]"
                    >
                      My Account
                    </Link>
                    <Link
                      href="/account/orders"
                      onClick={() => setAccountOpen(false)}
                      className="block px-3 py-2 text-xs text-[#29221f] hover:bg-[#efe5d8]"
                    >
                      My Orders
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        logoutCustomer();
                        setAccountOpen(false);
                      }}
                      className="flex w-full items-center gap-2 border-t border-[#dfd2c1] px-3 py-2 text-xs text-[#b44332] hover:bg-[#efe5d8] cursor-pointer"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      Logout
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      href="/account/login"
                      onClick={() => setAccountOpen(false)}
                      className="block px-3 py-2 text-xs font-medium text-[#29221f] hover:bg-[#efe5d8]"
                    >
                      Login
                    </Link>
                    <Link
                      href="/account/register"
                      onClick={() => setAccountOpen(false)}
                      className="block px-3 py-2 text-xs font-medium text-[#29221f] hover:bg-[#efe5d8]"
                    >
                      Register
                    </Link>
                  </>
                )}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={openDrawer}
            aria-label={`Open shopping basket with ${itemCount} items`}
            className="relative flex items-center gap-2 border border-[#dfd2c1] bg-[#efe5d8]/60 px-3.5 py-2 text-xs font-medium uppercase tracking-[0.14em] text-[#29221f] transition-colors hover:border-[#4a3027] hover:bg-[#efe5d8] cursor-pointer"
          >
            <ShoppingBag className="h-4 w-4 text-[#4a3027]" />
            <span className="hidden sm:inline">Basket</span>
            <span className="inline-flex h-5 min-w-5 items-center justify-center bg-[#4a3027] px-1.5 text-[10px] font-semibold text-[#f8f3ea]">
              {isHydrated ? itemCount : 0}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.24, ease: "easeInOut" }}
            aria-label="Mobile Navigation"
            className="overflow-hidden border-t border-[#dfd2c1] bg-[#f8f3ea] lg:hidden"
          >
            <div className="flex flex-col divide-y divide-[#dfd2c1]/60 px-6 py-4">
              {NAV_LINKS.map((link) => {
                const active = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "py-3.5 text-sm font-medium uppercase tracking-[0.18em] transition-colors",
                      active ? "text-[#c7855a]" : "text-[#29221f]"
                    )}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
