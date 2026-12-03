"use client";

import React, { useState } from "react";
import Link from "next/link";
import { X } from "lucide-react";

export function AnnouncementBar() {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  return (
    <div className="relative bg-[#4a3027] px-10 py-2.5 text-center text-[11px] font-medium uppercase tracking-[0.18em] text-[#f8f3ea]">
      <p className="mx-auto max-w-4xl truncate">
        Morning hearth bakes daily at 7:00 AM · Complimentary local delivery over{" "}
        <span className="text-[#c7855a]">$55</span>{" "}
        <Link
          href="/order"
          className="ml-2 underline decoration-[#c7855a] underline-offset-4 transition-colors hover:text-[#c7855a]"
        >
          Order Now
        </Link>
      </p>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        aria-label="Close announcement"
        className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#efe5d8]/70 transition-colors hover:text-[#f8f3ea] cursor-pointer"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
