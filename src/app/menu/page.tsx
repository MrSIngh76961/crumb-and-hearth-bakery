import React, { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import { MenuCatalog } from "@/components/menu/MenuCatalog";
import { ProductGridSkeleton } from "@/components/common/LoadingState";

export const metadata: Metadata = {
  title: "Daily Menu",
  description:
    "Explore Crumb & Hearth's daily selection of artisan sourdough breads, French cultured-butter croissants, celebration cakes, cookies, desserts, and specialty beverages.",
};

export default function MenuPage() {
  return (
    <>
      {/* Full-Width Food Photography Menu Hero */}
      <section className="relative overflow-hidden bg-[#29221f]">
        <div className="relative min-h-[340px] w-full sm:min-h-[390px]">
          <Image
            src="https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=1600&q=85"
            alt="Golden flaky croissants and fresh berries at Crumb & Hearth"
            fill
            priority
            sizes="100vw"
            className="object-cover object-center"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#29221f]/95 via-[#29221f]/70 to-[#29221f]/25"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#29221f]/80 via-transparent to-[#29221f]/30"
          />

          <div className="relative z-10 mx-auto flex min-h-[340px] max-w-7xl flex-col justify-center px-5 pb-16 pt-12 sm:min-h-[390px] sm:px-8">
            <div className="flex items-center gap-3">
              <span className="h-[1px] w-8 bg-[#c7855a]/70" />
              <span className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#c7855a]">
                Our Menu
              </span>
              <span className="h-[1px] w-8 bg-[#c7855a]/70" />
            </div>

            <h1 className="mt-3 max-w-xl font-serif text-4xl leading-[1.1] text-[#f8f3ea] sm:text-5xl lg:text-[3.5rem]">
              The Daily Bakehouse{" "}
              <span className="italic text-[#c7855a]">Menu</span>
            </h1>

            <p className="mt-4 max-w-lg text-sm leading-relaxed text-[#efe5d8]/85 sm:text-base">
              Artisan breads, decadent pastries, celebration cakes and more
              — freshly baked for every occasion.
            </p>
          </div>
        </div>
      </section>

      <Suspense
        fallback={
          <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8">
            <ProductGridSkeleton count={8} />
          </div>
        }
      >
        <MenuCatalog />
      </Suspense>
    </>
  );
}
