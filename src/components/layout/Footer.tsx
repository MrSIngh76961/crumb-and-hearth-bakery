import React from "react";
import Link from "next/link";
import { LOCATIONS } from "@/data/locations";
import { Newsletter } from "@/components/common/Newsletter";

export function Footer() {
  return (
    <footer className="border-t border-[#4a3027]/20 bg-[#29221f] text-[#f8f3ea]">
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-20">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-4">
            <Link href="/" className="inline-block">
              <span className="font-serif text-3xl tracking-tight text-[#f8f3ea]">
                Crumb &amp; Hearth
              </span>
            </Link>
            <p className="mt-2 text-xs uppercase tracking-[0.22em] text-[#c7855a]">
              Freshly Baked, Always Made with Love.
            </p>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-[#efe5d8]/75">
              An artisan European boulangerie &amp; patisserie rooted in slow
              wild fermentation, stone-milled heritage grains, and warm daily
              hospitality.
            </p>
            <div className="mt-7 max-w-xs">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#efe5d8]/90">
                The Morning Letter
              </p>
              <Newsletter variant="footer" />
            </div>
          </div>

          {/* Navigation */}
          <div className="lg:col-span-2">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#c7855a]">
              Explore
            </h3>
            <ul className="mt-5 space-y-3 text-sm text-[#efe5d8]/80">
              <li>
                <Link href="/menu" className="transition-colors hover:text-[#f8f3ea]">
                  Daily Menu
                </Link>
              </li>
              <li>
                <Link href="/about" className="transition-colors hover:text-[#f8f3ea]">
                  Our Story &amp; Craft
                </Link>
              </li>
              <li>
                <Link href="/order" className="transition-colors hover:text-[#f8f3ea]">
                  Order Online
                </Link>
              </li>
              <li>
                <Link href="/contact" className="transition-colors hover:text-[#f8f3ea]">
                  Contact &amp; Catering
                </Link>
              </li>
              <li>
                <Link href="/admin" className="transition-colors hover:text-[#c7855a]">
                  Admin Portal
                </Link>
              </li>
            </ul>
          </div>

          {/* Locations */}
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:col-span-6">
            {LOCATIONS.map((loc) => (
              <div key={loc.id}>
                <h3 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#c7855a]">
                  {loc.name}
                </h3>
                <p className="mt-3 text-sm font-medium text-[#f8f3ea]">
                  {loc.address}
                  <br />
                  {loc.cityStateZip}
                </p>
                <p className="mt-2 text-xs text-[#efe5d8]/75">{loc.phone}</p>
                <ul className="mt-3 space-y-1 text-xs text-[#efe5d8]/70">
                  {loc.hours.map((h) => (
                    <li key={h.days}>
                      <span className="text-[#efe5d8]/90">{h.days}:</span> {h.time}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Legal Bar */}
        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-[#efe5d8]/15 pt-8 text-xs text-[#efe5d8]/60 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} Crumb &amp; Hearth Bakery. All rights reserved.</p>
          <div className="flex flex-wrap gap-6">
            <Link
              href="/privacy-policy"
              className="transition-colors hover:text-[#f8f3ea]"
            >
              Privacy Policy
            </Link>
            <Link
              href="/terms"
              className="transition-colors hover:text-[#f8f3ea]"
            >
              Terms &amp; Conditions
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
