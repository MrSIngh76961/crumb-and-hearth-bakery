"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Eye, EyeOff, Lock, Mail, ShieldCheck } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("admin@crumbandhearth.com");
  const [password, setPassword] = useState("admin123");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/v1/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          password,
          rememberMe,
          portal: "admin",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error?.message || "Invalid admin credentials.");
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Network error while signing in. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#231712] px-5 py-12 text-[#29221F]">
      <Image
        src="https://images.unsplash.com/photo-1782177676949-f4af85ae4ff2?q=85&w=1920&auto=format&fit=crop"
        alt="Crumb & Hearth artisan bakery"
        fill
        priority
        sizes="100vw"
        className="object-cover object-center opacity-55"
      />
      <div className="absolute inset-0 bg-gradient-to-br from-[#1F1410]/85 via-[#352018]/75 to-[#1B110D]/90" />
      <div className="relative z-10 w-full max-w-md rounded-2xl border border-[#E7DCCD] bg-[#FFFCF7]/95 p-7 shadow-2xl backdrop-blur-md sm:p-9">
        <div className="flex items-center gap-3 border-b border-[#E7DCCD] pb-5">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#4A3027] text-[#F8F3EA]">
            <ShieldCheck className="h-5 w-5" />
          </span>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C7855A]">
              Crumb &amp; Hearth
            </p>
            <h1 className="font-serif text-2xl text-[#29221F]">
              Admin Console Sign In
            </h1>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {error && (
            <p
              role="alert"
              className="rounded-xl border border-[#b44332]/30 bg-[#b44332]/10 px-4 py-2.5 text-xs text-[#b44332]"
            >
              {error}
            </p>
          )}

          <div>
            <label
              htmlFor="admin-email"
              className="mb-1.5 block text-xs font-semibold text-[#29221F]"
            >
              Admin Email
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6b5850]" />
              <input
                id="admin-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-[#DFD2C1] bg-[#F8F3EA] py-2.5 pl-10 pr-4 text-sm focus:border-[#4A3027] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="mb-1.5 block text-xs font-semibold text-[#29221F]"
            >
              Password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6b5850]" />
              <input
                id="admin-password"
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-[#DFD2C1] bg-[#F8F3EA] py-2.5 pl-10 pr-10 text-sm focus:border-[#4A3027] focus:bg-white focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6b5850] hover:text-[#29221F] cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs text-[#6b5850] cursor-pointer">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="h-4 w-4 accent-[#4A3027]"
            />
            Keep admin session active
          </label>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-[#4A3027] px-5 py-3 text-sm font-semibold text-[#F8F3EA] transition-colors hover:bg-[#352018] disabled:opacity-60 cursor-pointer"
          >
            {loading ? "Signing in..." : "Sign In to Admin"}
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <div className="mt-6 flex items-center justify-between border-t border-[#E7DCCD] pt-4 text-xs text-[#6b5850]">
          <Link href="/" className="hover:text-[#29221F]">
            ← Back to Storefront
          </Link>
          <Link href="/staff/login" className="font-semibold text-[#C7855A] hover:underline">
            Staff Portal Login
          </Link>
        </div>
      </div>
    </div>
  );
}
