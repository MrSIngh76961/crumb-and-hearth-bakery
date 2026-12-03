"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function BestsellerBanner() {
  return (
    <section className="relative flex min-h-[290px] flex-col justify-between overflow-hidden rounded-2xl bg-[#352018] p-6 text-[#F8F3EA] shadow-[0_12px_32px_rgba(53,32,24,0.16)]">
      <Image
        src="https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=1000&q=85"
        alt="Freshly baked butter croissants at Crumb & Hearth"
        fill
        sizes="(max-width: 1024px) 100vw, 400px"
        className="object-cover object-center opacity-75"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-[#352018]/95 via-[#352018]/75 to-[#352018]/25"
      />

      <div className="relative z-10 max-w-[220px]">
        <h2 className="font-serif text-2xl leading-tight text-[#F8F3EA]">
          Today&apos;s Bestsellers
        </h2>
        <p className="mt-2 text-xs leading-relaxed text-[#F8F3EA]/80">
          Croissants, Sourdough and more...
        </p>

        <Link
          href="/admin/products"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#FFFCF7] px-4 py-2 text-xs font-semibold text-[#35251F] shadow-sm transition-colors hover:bg-[#D6A16D] hover:text-[#352018]"
        >
          <span>Manage Products</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Decorative Carousel Dots */}
      <div className="relative z-10 mt-6 flex items-center gap-1.5">
        <span className="h-1.5 w-4 rounded-full bg-[#D6A16D]" />
        <span className="h-1.5 w-1.5 rounded-full bg-[#F8F3EA]/40" />
        <span className="h-1.5 w-1.5 rounded-full bg-[#F8F3EA]/40" />
      </div>
    </section>
  );
}
