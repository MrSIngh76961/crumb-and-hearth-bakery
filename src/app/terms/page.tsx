import React from "react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description:
    "Terms and Conditions for ordering artisan breads, pastries, and custom cakes from Crumb & Hearth.",
};

export default function TermsPage() {
  return (
    <article className="mx-auto max-w-3xl px-5 py-16 sm:px-8 sm:py-24">
      <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#c7855a]">
        Legal Information
      </p>
      <h1 className="mt-2 font-serif text-4xl text-[#29221f] sm:text-5xl">
        Terms &amp; Conditions
      </h1>
      <p className="mt-3 text-xs uppercase tracking-[0.16em] text-[#6b5850]">
        Last Updated: November 2026
      </p>

      <div className="mt-10 space-y-8 border-t border-[#dfd2c1] pt-8 text-sm leading-relaxed text-[#6b5850]">
        <section>
          <h2 className="font-serif text-2xl text-[#29221f]">
            1. Daily Small-Batch Availability
          </h2>
          <p className="mt-3">
            Every loaf, croissant, and tart at Crumb &amp; Hearth is baked fresh
            in small daily batches. While we strive to keep our online menu
            accurate, limited-batch items may sell out during peak morning
            hours.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-2xl text-[#29221f]">
            2. Pre-Orders &amp; Custom Cakes
          </h2>
          <p className="mt-3">
            Celebration cakes marked as Pre-Order Only require at least 48 hours
            notice. Cancellations or schedule adjustments for pre-ordered cakes
            must be requested at least 24 hours prior to your scheduled pickup
            or delivery window.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-2xl text-[#29221f]">
            3. Allergen Notice
          </h2>
          <p className="mt-3">
            Our bakehouses handle organic wheat, rye, dairy, eggs, soy, sesame,
            and tree nuts daily. Even items crafted without wheat flour cannot
            be guaranteed free of trace cross-contact.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-2xl text-[#29221f]">
            4. Frontend Preview Notice
          </h2>
          <p className="mt-3">
            The current online ordering flow operates as a frontend preview with
            simulated order confirmation. No real financial transactions or
            payment processing occur on this site.
          </p>
        </section>
      </div>
    </article>
  );
}
