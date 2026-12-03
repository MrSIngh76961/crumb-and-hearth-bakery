import React from "react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "Privacy Policy for Crumb & Hearth Artisan Bakery regarding website usage, local basket storage, and guest inquiries.",
};

export default function PrivacyPolicyPage() {
  return (
    <article className="mx-auto max-w-3xl px-5 py-16 sm:px-8 sm:py-24">
      <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#c7855a]">
        Legal Information
      </p>
      <h1 className="mt-2 font-serif text-4xl text-[#29221f] sm:text-5xl">
        Privacy Policy
      </h1>
      <p className="mt-3 text-xs uppercase tracking-[0.16em] text-[#6b5850]">
        Last Updated: November 2026
      </p>

      <div className="mt-10 space-y-8 border-t border-[#dfd2c1] pt-8 text-sm leading-relaxed text-[#6b5850]">
        <section>
          <h2 className="font-serif text-2xl text-[#29221f]">
            1. Information We Collect
          </h2>
          <p className="mt-3">
            When you browse Crumb &amp; Hearth, subscribe to The Morning Letter,
            or submit an inquiry via our Contact page, you may voluntarily
            provide your name, email address, phone number, and delivery
            preferences. In this frontend preview, basket selections are stored
            locally in your browser via <code>localStorage</code> so your items
            remain available across page visits.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-2xl text-[#29221f]">
            2. How We Use Your Information
          </h2>
          <p className="mt-3">
            We use guest details solely to prepare bakery pickup or local
            delivery orders, respond to custom cake and catering inquiries, and
            send seasonal bakehouse announcements when you opt in to our
            newsletter.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-2xl text-[#29221f]">
            3. Data Retention &amp; Third Parties
          </h2>
          <p className="mt-3">
            Crumb &amp; Hearth never sells or rents guest contact information to
            third parties. You may clear your locally stored basket data at any
            time through your browser settings or by removing items from your
            basket.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-2xl text-[#29221f]">
            4. Contact Our Privacy Team
          </h2>
          <p className="mt-3">
            For questions regarding this Privacy Policy or your personal
            information, please contact us at{" "}
            <span className="font-medium text-[#29221f]">
              hello@crumbandhearth.com
            </span>
            .
          </p>
        </section>
      </div>
    </article>
  );
}
