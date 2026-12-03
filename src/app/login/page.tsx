"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  ChefHat,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
  User,
  Wheat,
} from "lucide-react";
import { useBakeryStore } from "@/context/BakeryStoreContext";

type PortalRole = "customer" | "staff" | "admin";

interface RolePreset {
  portal: PortalRole;
  label: string;
  subtitle: string;
  redirectTo: string;
  defaultEmail: string;
  defaultPassword: string;
  badge: string;
}

const ROLE_PRESETS: Record<PortalRole, RolePreset> = {
  customer: {
    portal: "customer",
    label: "Customer",
    subtitle: "Orders, saved addresses & bakery rewards",
    redirectTo: "/account/dashboard",
    defaultEmail: "claire.beaumont@example.com",
    defaultPassword: "bakery123",
    badge: "Guest & Member Portal",
  },
  staff: {
    portal: "staff",
    label: "Staff / Kitchen",
    subtitle: "Kitchen queue, baking, pickup & dispatch",
    redirectTo: "/staff/dashboard",
    defaultEmail: "marcus.kitchen@crumbandhearth.com",
    defaultPassword: "staff123",
    badge: "Bakehouse Operations",
  },
  admin: {
    portal: "admin",
    label: "Admin",
    subtitle: "Catalog, inventory, branches, promos & reports",
    redirectTo: "/admin",
    defaultEmail: "admin@crumbandhearth.com",
    defaultPassword: "admin123",
    badge: "Executive Console",
  },
};

const STAFF_QUICK_ACCOUNTS = [
  {
    name: "Marcus Bellini",
    role: "Kitchen Manager",
    email: "marcus.kitchen@crumbandhearth.com",
  },
  {
    name: "Clara Moreau",
    role: "Head Baker",
    email: "clara.baker@crumbandhearth.com",
  },
  {
    name: "Noah Reed",
    role: "Counter / Pickup",
    email: "noah.pickup@crumbandhearth.com",
  },
  {
    name: "David Kim",
    role: "Delivery Dispatch",
    email: "david.dispatch@crumbandhearth.com",
  },
];

export default function UnifiedRoleLoginPage() {
  const router = useRouter();
  const { refreshFromServer } = useBakeryStore();

  const [portal, setPortal] = useState<PortalRole>("customer");
  const [email, setEmail] = useState(ROLE_PRESETS.customer.defaultEmail);
  const [password, setPassword] = useState(ROLE_PRESETS.customer.defaultPassword);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const activePreset = ROLE_PRESETS[portal];

  const handleSelectPortal = (nextPortal: PortalRole) => {
    setPortal(nextPortal);
    setEmail(ROLE_PRESETS[nextPortal].defaultEmail);
    setPassword(ROLE_PRESETS[nextPortal].defaultPassword);
    setError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/v1/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          password,
          rememberMe,
          portal,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error?.message || "Invalid email or password.");
        return;
      }
      await refreshFromServer();
      router.push(activePreset.redirectTo);
      router.refresh();
    } catch {
      setError("Network error while signing in. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#231712] px-4 py-10 sm:px-6">
      {/* Full-bleed Artisan Bakery Background Image */}
      <Image
        src="https://images.unsplash.com/photo-1782177676949-f4af85ae4ff2?q=85&w=1920&auto=format&fit=crop"
        alt="Crumb & Hearth artisan sourdough and pastries"
        fill
        priority
        sizes="100vw"
        className="object-cover object-center opacity-60"
      />
      <div className="absolute inset-0 bg-gradient-to-br from-[#1F1410]/90 via-[#352018]/75 to-[#1B110D]/90" />

      {/* Main Split Glass Container */}
      <div className="relative z-10 grid w-full max-w-5xl overflow-hidden rounded-3xl border border-[#E7DCCD]/25 bg-[#FFFCF7]/95 shadow-[0_30px_90px_rgba(0,0,0,0.55)] backdrop-blur-md lg:grid-cols-12">
        {/* Left Brand Showcase */}
        <div className="relative hidden flex-col justify-between overflow-hidden bg-[#352018] p-10 text-[#F8F3EA] lg:col-span-5 lg:flex">
          <Image
            src="/order-summary-bg.jpg"
            alt="Warm bakery hearth"
            fill
            sizes="40vw"
            className="object-cover opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#24150F] via-[#352018]/70 to-[#352018]/80" />

          <div className="relative z-10">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#C7855A] text-[#231712] shadow-md">
                <Wheat className="h-5 w-5" />
              </span>
              <div>
                <p className="font-serif text-xl tracking-wide text-[#F8F3EA]">
                  Crumb &amp; Hearth
                </p>
                <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#D6A16D]">
                  Artisan Bakehouse
                </p>
              </div>
            </Link>
          </div>

          <div className="relative z-10 space-y-4">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D6A16D]/30 bg-[#C7855A]/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#D6A16D]">
              <Sparkles className="h-3.5 w-3.5" />
              {activePreset.badge}
            </span>
            <h2 className="font-serif text-3xl leading-snug text-[#F8F3EA]">
              One unified portal for every bakehouse role.
            </h2>
            <p className="text-sm leading-relaxed text-[#EFE5D8]/80">
              {activePreset.subtitle}. Protected by server-side PostgreSQL
              sessions and role-based access control.
            </p>
          </div>

          <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-5 text-xs text-[#EFE5D8]/70">
            <Link href="/" className="hover:text-white">
              ← Public Storefront
            </Link>
            <Link href="/menu" className="hover:text-white">
              Browse Menu →
            </Link>
          </div>
        </div>

        {/* Right Role-Based Login Form */}
        <div className="p-6 sm:p-10 lg:col-span-7">
          <div className="mb-6 flex items-center justify-between lg:hidden">
            <Link
              href="/"
              className="inline-flex items-center gap-2 font-serif text-lg text-[#29221F]"
            >
              <Wheat className="h-5 w-5 text-[#C7855A]" />
              Crumb &amp; Hearth
            </Link>
            <Link href="/" className="text-xs font-medium text-[#6B5850]">
              Storefront →
            </Link>
          </div>

          <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#C7855A]">
            Role-Based Sign In
          </p>
          <h1 className="mt-1 font-serif text-3xl text-[#29221F]">
            Welcome Back
          </h1>
          <p className="mt-1 text-xs text-[#6B5850]">
            Select your portal role below to sign in.
          </p>

          {/* Role Selector Tabs */}
          <div className="mt-5 grid grid-cols-3 gap-2 rounded-2xl border border-[#E7DCCD] bg-[#F8F3EA] p-1.5">
            <button
              type="button"
              onClick={() => handleSelectPortal("customer")}
              className={`flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-semibold transition-all cursor-pointer ${
                portal === "customer"
                  ? "bg-[#4A3027] text-[#F8F3EA] shadow-sm"
                  : "text-[#6B5850] hover:text-[#29221F]"
              }`}
            >
              <User className="h-3.5 w-3.5" />
              Customer
            </button>
            <button
              type="button"
              onClick={() => handleSelectPortal("staff")}
              className={`flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-semibold transition-all cursor-pointer ${
                portal === "staff"
                  ? "bg-[#4A3027] text-[#F8F3EA] shadow-sm"
                  : "text-[#6B5850] hover:text-[#29221F]"
              }`}
            >
              <ChefHat className="h-3.5 w-3.5" />
              Staff
            </button>
            <button
              type="button"
              onClick={() => handleSelectPortal("admin")}
              className={`flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-semibold transition-all cursor-pointer ${
                portal === "admin"
                  ? "bg-[#4A3027] text-[#F8F3EA] shadow-sm"
                  : "text-[#6B5850] hover:text-[#29221F]"
              }`}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Admin
            </button>
          </div>

          {/* Staff Quick Role Switcher (Prefills Email/Password) */}
          {portal === "staff" && (
            <div className="mt-4">
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[#6B5850]">
                Quick-Fill Staff Role
              </p>
              <div className="grid grid-cols-2 gap-2">
                {STAFF_QUICK_ACCOUNTS.map((acc) => (
                  <button
                    key={acc.email}
                    type="button"
                    onClick={() => {
                      setEmail(acc.email);
                      setPassword("staff123");
                      setError("");
                    }}
                    className={`rounded-xl border px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
                      email === acc.email
                        ? "border-[#C7855A] bg-[#C7855A]/10 text-[#29221F]"
                        : "border-[#E7DCCD] bg-white text-[#6B5850] hover:border-[#C7855A]/60"
                    }`}
                  >
                    <p className="font-semibold text-[#29221F]">{acc.name}</p>
                    <p className="text-[11px] text-[#C7855A]">{acc.role}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            {error && (
              <p
                role="alert"
                className="rounded-xl border border-[#B44332]/30 bg-[#B44332]/10 px-4 py-2.5 text-xs text-[#B44332]"
              >
                {error}
              </p>
            )}

            <div>
              <label
                htmlFor="portal-email"
                className="mb-1.5 block text-xs font-semibold text-[#29221F]"
              >
                Email Address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B5850]" />
                <input
                  id="portal-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-[#DFD2C1] bg-[#F8F3EA] py-2.5 pl-10 pr-4 text-sm text-[#29221F] focus:border-[#4A3027] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="portal-password"
                className="mb-1.5 block text-xs font-semibold text-[#29221F]"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B5850]" />
                <input
                  id="portal-password"
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-[#DFD2C1] bg-[#F8F3EA] py-2.5 pl-10 pr-10 text-sm text-[#29221F] focus:border-[#4A3027] focus:bg-white focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6B5850] hover:text-[#29221F] cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs text-[#6B5850]">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 accent-[#4A3027]"
                />
                Remember me
              </label>
              {portal === "customer" && (
                <Link
                  href="/account/forgot-password"
                  className="font-medium text-[#C7855A] hover:underline"
                >
                  Forgot password?
                </Link>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#4A3027] px-5 py-3 text-sm font-semibold text-[#F8F3EA] shadow-md transition-colors hover:bg-[#352018] disabled:opacity-60 cursor-pointer"
            >
              {loading
                ? "Signing in..."
                : `Sign In as ${activePreset.label}`}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          {portal === "customer" && (
            <p className="mt-5 text-center text-xs text-[#6B5850]">
              New to Crumb &amp; Hearth?{" "}
              <Link
                href="/account/register"
                className="font-semibold text-[#C7855A] hover:underline"
              >
                Create a Customer Account
              </Link>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
