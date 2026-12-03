"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Eye, EyeOff, Lock, Mail } from "lucide-react";
import { useBakeryStore } from "@/context/BakeryStoreContext";

export function LoginForm() {
  const router = useRouter();
  const { loginCustomer } = useBakeryStore();
  const [email, setEmail] = useState("claire.beaumont@example.com");
  const [password, setPassword] = useState("bakery123");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState("");

  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }
    if (password.length < 4) {
      setError("Please enter your password (at least 4 characters).");
      return;
    }
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/v1/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          password,
          rememberMe,
          portal: "customer",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error?.message || "Invalid email or password.");
        return;
      }
      loginCustomer(email.trim());
      router.push("/account/dashboard");
      router.refresh();
    } catch {
      setError("Network error while signing in. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-busy={submitting}
      className="space-y-5 rounded-2xl border border-[#dfd2c1] bg-[#fcf9f3] p-6 shadow-[0_14px_40px_rgba(74,48,39,0.08)] sm:p-8"
    >
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#c7855a]">
          Welcome Back
        </p>
        <h1 className="mt-1.5 font-serif text-3xl text-[#29221f]">
          Sign In to Your Account
        </h1>
        <p className="mt-1 text-xs text-[#6b5850]">
          Frontend preview login — your basket items remain preserved.
        </p>
      </div>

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
          htmlFor="login-email"
          className="mb-1.5 block text-xs font-semibold text-[#29221f]"
        >
          Email Address
        </label>
        <div className="relative">
          <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6b5850]" />
          <input
            id="login-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl border border-[#dfd2c1] bg-[#f8f3ea] py-2.5 pl-10 pr-4 text-sm focus:border-[#4a3027] focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="login-password"
          className="mb-1.5 block text-xs font-semibold text-[#29221f]"
        >
          Password
        </label>
        <div className="relative">
          <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6b5850]" />
          <input
            id="login-password"
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-xl border border-[#dfd2c1] bg-[#f8f3ea] py-2.5 pl-10 pr-10 text-sm focus:border-[#4a3027] focus:bg-white focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6b5850] hover:text-[#29221f] cursor-pointer"
          >
            {showPassword ? (
              <EyeOff className="h-4 w-4" />
            ) : (
              <Eye className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      <div className="flex items-center justify-between text-xs">
        <label className="flex cursor-pointer items-center gap-2 text-[#6b5850]">
          <input
            type="checkbox"
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
            className="accent-[#4a3027]"
          />
          Remember me
        </label>
        <Link
          href="/account/forgot-password"
          className="font-medium text-[#c7855a] hover:text-[#4a3027]"
        >
          Forgot password?
        </Link>
      </div>

      <button
        type="submit"
        className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#4a3027] py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#f8f3ea] transition-colors hover:bg-[#c7855a] cursor-pointer"
      >
        <span>Sign In</span>
        <ArrowRight className="h-3.5 w-3.5" />
      </button>

      <p className="text-center text-xs text-[#6b5850]">
        New to Crumb &amp; Hearth?{" "}
        <Link
          href="/account/register"
          className="font-semibold text-[#4a3027] underline underline-offset-4 hover:text-[#c7855a]"
        >
          Create an Account
        </Link>
      </p>
    </form>
  );
}
