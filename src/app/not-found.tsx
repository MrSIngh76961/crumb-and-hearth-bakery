import React from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Wheat } from "lucide-react";

export default function NotFound() {
  return (
    <section className="mx-auto flex max-w-3xl flex-col items-center justify-center px-5 py-24 text-center sm:px-8 sm:py-32">
      <div className="mb-6 flex h-14 w-14 items-center justify-center border border-[#dfd2c1] bg-[#efe5d8] text-[#c7855a]">
        <Wheat className="h-6 w-6" />
      </div>
      <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#c7855a]">
        Error 404
      </p>
      <h1 className="mt-3 font-serif text-4xl text-[#29221f] sm:text-5xl">
        This Loaf Has Left the Rack
      </h1>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-[#6b5850] sm:text-base">
        The page you&apos;re looking for couldn&apos;t be found. Perhaps it
        sold out early this morning—let&apos;s guide you back to the warm
        hearths.
      </p>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
        <Link
          href="/"
          className="inline-flex items-center gap-2 bg-[#4a3027] px-6 py-3.5 text-xs font-medium uppercase tracking-[0.16em] text-[#f8f3ea] transition-colors hover:bg-[#37221b]"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Return Home
        </Link>
        <Link
          href="/menu"
          className="inline-flex items-center gap-2 border border-[#4a3027] px-6 py-3.5 text-xs font-medium uppercase tracking-[0.16em] text-[#4a3027] transition-colors hover:bg-[#4a3027] hover:text-[#f8f3ea]"
        >
          Browse Daily Menu <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </section>
  );
}
