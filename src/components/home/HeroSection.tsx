"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, ShoppingBag } from "lucide-react";

export function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-[#29221f]">
      <div className="relative min-h-[560px] w-full sm:min-h-[640px] lg:min-h-[680px]">
        {/* Full-Width Local Bakery Photography */}
        <Image
          src="/home%20hero.png"
          alt="Crumb & Hearth artisan sourdough loaves, croissants, and berries"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />

        {/* Directional Dark Gradient Overlay */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#29221f]/95 via-[#29221f]/70 to-[#29221f]/20"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#29221f]/75 via-transparent to-[#29221f]/35"
        />

        {/* Hero Content */}
        <div className="relative z-10 mx-auto flex min-h-[560px] max-w-7xl flex-col justify-center px-5 pb-20 pt-16 sm:min-h-[640px] sm:px-8 lg:min-h-[680px]">
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: "easeOut" }}
            className="max-w-xl"
          >
            <div className="flex items-center gap-3">
              <span className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#efe5d8]/90">
                Artisan Bakery
              </span>
              <span className="h-[1px] w-14 bg-[#c7855a]/75" />
            </div>

            <h1 className="mt-4 font-serif text-4xl leading-[1.08] tracking-tight text-[#f8f3ea] sm:text-6xl lg:text-[4rem]">
              Freshly Baked, Always Made{" "}
              <span className="italic text-[#c7855a]">with Love.</span>
            </h1>

            <p className="mt-5 max-w-md text-sm leading-relaxed text-[#efe5d8]/85 sm:text-base">
              Artisan breads, decadent pastries and celebration cakes —
              crafted daily with stone-milled grains and cultured butter.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                href="/menu"
                className="inline-flex items-center gap-2 rounded-full bg-[#c7855a] px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#f8f3ea] transition-colors hover:bg-[#b57348]"
              >
                Explore Our Menu <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/order"
                className="inline-flex items-center gap-2 rounded-full border border-[#efe5d8]/45 bg-[#29221f]/55 px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#f8f3ea] backdrop-blur-sm transition-colors hover:border-[#f8f3ea] hover:bg-[#29221f]"
              >
                <ShoppingBag className="h-3.5 w-3.5 text-[#c7855a]" />
                Order Online
              </Link>
            </div>
          </motion.div>
        </div>

        {/* Organic Curved Bottom Wave */}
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
  );
}
