"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { useBakeryStore } from "@/context/BakeryStoreContext";

export function RegisterForm() {
  const router = useRouter();
  const { registerCustomer } = useBakeryStore();
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    acceptTerms: true,
  });
  const [error, setError] = useState("");

  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.firstName.trim() || !form.lastName.trim()) {
      setError("Please enter your first and last name.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }
    if (form.phone.trim().length < 7) {
      setError("Please enter a valid phone number.");
      return;
    }
    if (form.password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (!form.acceptTerms) {
      setError("Please accept the Terms & Conditions to continue.");
      return;
    }

    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/v1/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: `${form.firstName.trim()} ${form.lastName.trim()}`,
          email: form.email.trim(),
          phone: form.phone.trim(),
          password: form.password,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error?.message || "Could not create account.");
        return;
      }
      registerCustomer({
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
      });
      router.push("/account/dashboard");
      router.refresh();
    } catch {
      setError("Network error while creating account.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-busy={submitting}
      className="space-y-4 rounded-2xl border border-[#dfd2c1] bg-[#fcf9f3] p-6 shadow-[0_14px_40px_rgba(74,48,39,0.08)] sm:p-8"
    >
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#c7855a]">
          Join the Bakehouse
        </p>
        <h1 className="mt-1.5 font-serif text-3xl text-[#29221f]">
          Create Your Account
        </h1>
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-xl border border-[#b44332]/30 bg-[#b44332]/10 px-4 py-2.5 text-xs text-[#b44332]"
        >
          {error}
        </p>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-semibold text-[#29221f]">
            First Name *
          </label>
          <input
            type="text"
            value={form.firstName}
            onChange={(e) => setForm({ ...form, firstName: e.target.value })}
            className="w-full rounded-xl border border-[#dfd2c1] bg-[#f8f3ea] px-3.5 py-2.5 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-[#29221f]">
            Last Name *
          </label>
          <input
            type="text"
            value={form.lastName}
            onChange={(e) => setForm({ ...form, lastName: e.target.value })}
            className="w-full rounded-xl border border-[#dfd2c1] bg-[#f8f3ea] px-3.5 py-2.5 text-sm"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-semibold text-[#29221f]">
            Email *
          </label>
          <input
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full rounded-xl border border-[#dfd2c1] bg-[#f8f3ea] px-3.5 py-2.5 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-[#29221f]">
            Phone *
          </label>
          <input
            type="tel"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className="w-full rounded-xl border border-[#dfd2c1] bg-[#f8f3ea] px-3.5 py-2.5 text-sm"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-semibold text-[#29221f]">
            Password *
          </label>
          <input
            type="password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="w-full rounded-xl border border-[#dfd2c1] bg-[#f8f3ea] px-3.5 py-2.5 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-[#29221f]">
            Confirm Password *
          </label>
          <input
            type="password"
            value={form.confirmPassword}
            onChange={(e) =>
              setForm({ ...form, confirmPassword: e.target.value })
            }
            className="w-full rounded-xl border border-[#dfd2c1] bg-[#f8f3ea] px-3.5 py-2.5 text-sm"
          />
        </div>
      </div>

      <label className="flex cursor-pointer items-center gap-2 text-xs text-[#6b5850]">
        <input
          type="checkbox"
          checked={form.acceptTerms}
          onChange={(e) => setForm({ ...form, acceptTerms: e.target.checked })}
          className="accent-[#4a3027]"
        />
        <span>
          I accept the{" "}
          <Link href="/terms" className="underline">
            Terms &amp; Conditions
          </Link>{" "}
          and{" "}
          <Link href="/privacy-policy" className="underline">
            Privacy Policy
          </Link>
          .
        </span>
      </label>

      <button
        type="submit"
        className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#4a3027] py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#f8f3ea] transition-colors hover:bg-[#c7855a] cursor-pointer"
      >
        <span>Create Account</span>
        <ArrowRight className="h-3.5 w-3.5" />
      </button>

      <p className="text-center text-xs text-[#6b5850]">
        Already have an account?{" "}
        <Link
          href="/account/login"
          className="font-semibold text-[#4a3027] underline underline-offset-4 hover:text-[#c7855a]"
        >
          Sign In
        </Link>
      </p>
    </form>
  );
}
