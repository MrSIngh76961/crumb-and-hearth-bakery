"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Mail } from "lucide-react";
import { useToast } from "@/context/ToastContext";

export default function ForgotPasswordPage() {
  const { showToast } = useToast();
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      showToast({
        title: "Invalid email",
        description: "Please enter a valid email address.",
        variant: "error",
      });
      return;
    }
    try {
      await fetch("/api/v1/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      setSent(true);
      showToast({
        title: "Reset link sent",
        description: `If an account exists for ${email}, instructions have been sent.`,
        variant: "success",
      });
    } catch {
      showToast({
        title: "Error",
        description: "Unable to request password reset right now.",
        variant: "error",
      });
    }
  };

  return (
    <section className="mx-auto max-w-md px-5 py-16 sm:py-24">
      <div className="rounded-2xl border border-[#dfd2c1] bg-[#fcf9f3] p-6 shadow-sm sm:p-8">
        {sent ? (
          <div className="text-center">
            <CheckCircle2 className="mx-auto h-10 w-10 text-[#c7855a]" />
            <h1 className="mt-4 font-serif text-2xl text-[#29221f]">
              Check Your Inbox
            </h1>
            <p className="mt-2 text-xs leading-relaxed text-[#6b5850]">
              If an account exists for <strong>{email}</strong>, a simulated
              password reset link has been dispatched.
            </p>
            <Link
              href="/account/login"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#4a3027] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#f8f3ea]"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Return to Login
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#c7855a]">
              Account Recovery
            </p>
            <h1 className="font-serif text-3xl text-[#29221f]">
              Reset Password
            </h1>
            <p className="text-xs text-[#6b5850]">
              Enter your email address and we&apos;ll send reset instructions.
            </p>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6b5850]" />
              <input
                type="email"
                required
                placeholder="claire@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-[#dfd2c1] bg-[#f8f3ea] py-2.5 pl-10 pr-4 text-sm"
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-full bg-[#4a3027] py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#f8f3ea] hover:bg-[#c7855a] cursor-pointer"
            >
              Send Reset Link
            </button>
            <Link
              href="/account/login"
              className="block text-center text-xs font-medium text-[#6b5850] hover:text-[#4a3027]"
            >
              ← Back to Login
            </Link>
          </form>
        )}
      </div>
    </section>
  );
}
