"use client";

import React, { useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import { useToast } from "@/context/ToastContext";

export function Newsletter({ variant = "section" }: { variant?: "section" | "footer" }) {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [error, setError] = useState("");
  const { showToast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setError("Please enter a valid email address.");
      return;
    }

    setError("");
    try {
      const res = await fetch("/api/v1/public/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmed }),
      });
      if (!res.ok) {
        setError("Unable to subscribe right now. Please try again.");
        return;
      }
      setSubscribed(true);
      setEmail("");
      showToast({
        title: "Welcome to The Morning Letter",
        description: "You're subscribed for seasonal bake drops and invitations.",
        variant: "success",
      });
    } catch {
      setError("Network error. Please try again.");
    }
  };

  if (variant === "footer") {
    return (
      <form onSubmit={handleSubmit} noValidate className="mt-4">
        <div className="flex border-b border-[#efe5d8]/30 pb-2 focus-within:border-[#c7855a]">
          <label htmlFor="footer-newsletter" className="sr-only">
            Email address
          </label>
          <input
            id="footer-newsletter"
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (error) setError("");
            }}
            placeholder="Your email address"
            className="w-full bg-transparent text-sm text-[#f8f3ea] placeholder:text-[#efe5d8]/50 focus:outline-none"
          />
          <button
            type="submit"
            aria-label="Subscribe to newsletter"
            className="ml-2 flex items-center gap-1 text-xs font-medium uppercase tracking-[0.16em] text-[#c7855a] transition-colors hover:text-[#f8f3ea] cursor-pointer"
          >
            {subscribed ? <Check className="h-4 w-4" /> : <ArrowRight className="h-4 w-4" />}
          </button>
        </div>
        {error && <p className="mt-2 text-xs text-[#e88d72]">{error}</p>}
        {subscribed && !error && (
          <p className="mt-2 text-xs text-[#c7855a]">
            Thank you—watch your inbox for our next seasonal bake.
          </p>
        )}
      </form>
    );
  }

  return (
    <section className="border-y border-[#dfd2c1] bg-[#efe5d8]/65 py-20 sm:py-24">
      <div className="mx-auto max-w-4xl px-5 text-center sm:px-8">
        <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#c7855a]">
          The Morning Letter
        </p>
        <h2 className="mt-3 font-serif text-3xl text-[#29221f] sm:text-4xl">
          Notes from the Hearth, Once a Week
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-[#6b5850] sm:text-base">
          Be the first to know when seasonal galettes, holiday panettone, and
          limited single-origin flour loaves leave the stone deck.
        </p>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="mx-auto mt-8 flex max-w-lg flex-col gap-3 sm:flex-row"
        >
          <label htmlFor="section-newsletter" className="sr-only">
            Email address
          </label>
          <input
            id="section-newsletter"
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (error) setError("");
              if (subscribed) setSubscribed(false);
            }}
            placeholder="Enter your email address"
            className="flex-1 border border-[#dfd2c1] bg-[#f8f3ea] px-4 py-3.5 text-sm text-[#29221f] placeholder:text-[#6b5850]/60 focus:border-[#4a3027] focus:outline-none"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 bg-[#4a3027] px-7 py-3.5 text-xs font-medium uppercase tracking-[0.16em] text-[#f8f3ea] transition-colors hover:bg-[#37221b] cursor-pointer"
          >
            {subscribed ? (
              <>
                <Check className="h-4 w-4" /> Subscribed
              </>
            ) : (
              <>
                Subscribe <ArrowRight className="h-3.5 w-3.5" />
              </>
            )}
          </button>
        </form>
        {error && <p className="mt-2.5 text-xs text-[#b44332]">{error}</p>}
        <p className="mt-4 text-xs text-[#6b5850]/80">
          Thoughtful dispatches only. Unsubscribe anytime.
        </p>
      </div>
    </section>
  );
}
