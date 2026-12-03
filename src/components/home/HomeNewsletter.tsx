"use client";

import React, { useState } from "react";
import { ArrowRight, Check, Mail } from "lucide-react";
import { useToast } from "@/context/ToastContext";

export function HomeNewsletter() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [error, setError] = useState("");
  const { showToast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setError("Please enter a valid email address.");
      return;
    }

    setError("");
    setSubscribed(true);
    setEmail("");
    showToast({
      title: "Welcome to The Morning Letter",
      description: "You're subscribed for seasonal bake drops and exclusive offers.",
      variant: "success",
    });
  };

  return (
    <section className="border-t border-[#dfd2c1] bg-[#efe5d8]/55 py-12 sm:py-14">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-5 sm:px-8 lg:flex-row lg:items-center">
        <div>
          <h2 className="font-serif text-2xl text-[#29221f] sm:text-3xl">
            Stay in the Loop
          </h2>
          <p className="mt-1 text-sm text-[#6b5850]">
            Get updates on new bakes, seasonal specials and exclusive offers.
          </p>
        </div>

        <div className="w-full max-w-lg">
          <form
            onSubmit={handleSubmit}
            noValidate
            className="flex flex-col gap-2.5 sm:flex-row sm:items-center"
          >
            <div className="relative flex-1">
              <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6b5850]" />
              <label htmlFor="home-newsletter" className="sr-only">
                Email address
              </label>
              <input
                id="home-newsletter"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError("");
                  if (subscribed) setSubscribed(false);
                }}
                placeholder="Your email address"
                className="w-full rounded-full border border-[#dfd2c1] bg-[#f8f3ea] py-3 pl-11 pr-4 text-sm text-[#29221f] placeholder:text-[#6b5850]/65 focus:border-[#4a3027] focus:bg-white focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[#4a3027] px-7 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#f8f3ea] transition-colors hover:bg-[#c7855a] cursor-pointer"
            >
              {subscribed ? (
                <>
                  <Check className="h-3.5 w-3.5" /> Subscribed
                </>
              ) : (
                <>
                  Subscribe <ArrowRight className="h-3.5 w-3.5" />
                </>
              )}
            </button>
          </form>
          {error && <p className="mt-2 pl-4 text-xs text-[#b44332]">{error}</p>}
        </div>
      </div>
    </section>
  );
}
