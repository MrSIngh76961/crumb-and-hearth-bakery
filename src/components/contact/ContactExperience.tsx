"use client";

import React from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  ArrowRight,
  CalendarHeart,
  Clock,
  Croissant,
  Headphones,
  Mail,
  MapPin,
  Phone,
  Wheat,
} from "lucide-react";
import { LOCATIONS } from "@/data/locations";
import { FAQS } from "@/data/faqs";
import { ContactForm } from "./ContactForm";
import { FAQAccordion } from "./FAQAccordion";

const CONTACT_CHANNELS = [
  {
    icon: Mail,
    title: "General Inquiries",
    line1: "hello@crumbandhearth.com",
    line2: "",
  },
  {
    icon: CalendarHeart,
    title: "Events & Catering",
    line1: "events@crumbandhearth.com",
    line2: "",
  },
  {
    icon: Headphones,
    title: "Hospitality Desk",
    line1: "Daily, 7:30 AM – 6:00 PM EST",
    line2: "+1 (212) 555-0184",
  },
];

export function ContactExperience() {
  return (
    <div className="relative overflow-hidden bg-[#f8f3ea] text-[#29221f]">
      {/* 1. Cinematic Full-Width Bakery Hero with Curved Bottom Wave */}
      <section className="relative overflow-hidden bg-[#29221f]">
        <div className="relative min-h-[340px] w-full sm:min-h-[390px]">
          <Image
            src="https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=1600&q=85"
            alt="Artisan coffee and freshly baked croissants at Crumb & Hearth"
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
            className="absolute inset-0 bg-gradient-to-t from-[#29221f]/75 via-transparent to-[#29221f]/35"
          />

          <div className="relative z-10 mx-auto flex min-h-[340px] max-w-7xl flex-col justify-center px-5 pb-16 pt-12 sm:min-h-[390px] sm:px-8">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: "easeOut" }}
              className="max-w-xl"
            >
              <div className="flex items-center gap-3">
                <span className="h-[1px] w-8 bg-[#c7855a]/70" />
                <span className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#efe5d8]/90">
                  Get in Touch
                </span>
                <span className="h-[1px] w-8 bg-[#c7855a]/70" />
              </div>

              <h1 className="mt-3 font-serif text-4xl leading-[1.1] text-[#f8f3ea] sm:text-5xl lg:text-[3.5rem]">
                We&apos;d Love to <br />
                Hear from <span className="text-[#c7855a]">You.</span>
              </h1>

              <p className="mt-4 max-w-md text-sm leading-relaxed text-[#efe5d8]/85 sm:text-base">
                Have a question, special request, or planning an event? Our team
                is here to help.
              </p>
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

      {/* 2. Contact Info (Clean Left Column) + Inquiry Form Card (Right Column) */}
      <section className="relative mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:py-20">
        {/* Subtle decorative wheat watermark on left */}
        <Wheat
          aria-hidden="true"
          className="pointer-events-none absolute -left-8 bottom-8 hidden h-44 w-44 rotate-12 text-[#c7855a]/10 lg:block"
        />

        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <div className="space-y-8 lg:col-span-5 lg:pl-6">
            {CONTACT_CHANNELS.map(({ icon: Icon, title, line1, line2 }, idx) => (
              <motion.div
                key={title}
                initial={{ opacity: 0, x: -12 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.4, delay: idx * 0.08 }}
                className="flex items-start gap-4"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#dfd2c1] bg-[#efe5d8]/70 text-[#c7855a]">
                  <Icon className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="font-serif text-lg font-semibold text-[#29221f]">
                    {title}
                  </h2>
                  <p className="mt-0.5 text-sm text-[#4a3027]">{line1}</p>
                  {line2 && (
                    <p className="mt-0.5 text-sm text-[#4a3027]">{line2}</p>
                  )}
                </div>
              </motion.div>
            ))}
          </div>

          <div className="lg:col-span-7">
            <ContactForm />
          </div>
        </div>
      </section>

      {/* 3. Visit Our Bakehouses — Two Storefront Cards */}
      <section className="border-y border-[#dfd2c1]/70 bg-[#efe5d8]/50 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="text-center">
            <div className="flex items-center justify-center gap-3">
              <span className="h-[1px] w-10 bg-[#c7855a]/60" />
              <span className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#c7855a]">
                Our Locations
              </span>
              <span className="h-[1px] w-10 bg-[#c7855a]/60" />
            </div>
            <h2 className="mt-2 font-serif text-3xl text-[#29221f] sm:text-4xl">
              Visit Our Bakehouses
            </h2>
            <p className="mx-auto mt-2.5 max-w-xl text-sm text-[#6b5850]">
              Stop by, say hello, and enjoy fresh bakes at either of our
              locations.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-2">
            {LOCATIONS.map((loc, idx) => (
              <motion.article
                key={loc.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.45, delay: idx * 0.08 }}
                className="group overflow-hidden rounded-2xl border border-[#dfd2c1] bg-[#fcf9f3] shadow-[0_10px_30px_rgba(74,48,39,0.06)] transition-all duration-300 hover:border-[#c7855a] hover:bg-[#efe5d8] hover:shadow-[0_16px_38px_rgba(74,48,39,0.12)]"
              >
                <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#efe5d8]">
                  <Image
                    src={loc.image}
                    alt={loc.alt}
                    fill
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                  />
                  <span className="absolute left-4 top-4 rounded-full bg-[#c7855a] px-3.5 py-1 text-[10px] font-semibold tracking-wide text-[#f8f3ea] shadow-sm">
                    {idx === 0 ? "Original Location" : "New Location"}
                  </span>
                </div>

                <div className="p-6 sm:p-7">
                  <h3 className="font-serif text-2xl text-[#29221f]">
                    {loc.name}
                  </h3>
                  <p className="mt-0.5 text-xs text-[#6b5850]">
                    {loc.subtitle}
                  </p>

                  <div className="mt-5 grid grid-cols-1 gap-4 border-t border-[#dfd2c1] pt-4 text-xs text-[#6b5850] sm:grid-cols-2">
                    <div className="space-y-2">
                      <div className="flex items-start gap-2">
                        <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#c7855a]" />
                        <span>
                          <strong className="font-semibold text-[#29221f]">
                            {loc.address}
                          </strong>
                          , {loc.cityStateZip}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Phone className="h-3.5 w-3.5 shrink-0 text-[#c7855a]" />
                        <a
                          href={`tel:${loc.phone.replace(/[^+\d]/g, "")}`}
                          className="hover:text-[#4a3027]"
                        >
                          {loc.phone}
                        </a>
                      </div>
                    </div>

                    <div className="flex items-start gap-2">
                      <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#c7855a]" />
                      <ul className="w-full space-y-1">
                        {loc.hours.map((h) => (
                          <li
                            key={h.days}
                            className="flex justify-between gap-2"
                          >
                            <span className="font-semibold text-[#29221f]">
                              {h.days}
                            </span>
                            <span>{h.time}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <ul className="mt-4 flex flex-wrap gap-2">
                    {loc.highlights.map((item) => (
                      <li
                        key={item}
                        className="rounded-md border border-[#dfd2c1] bg-[#f8f3ea] px-2.5 py-1 text-[11px] text-[#6b5850]"
                      >
                        {item}
                      </li>
                    ))}
                  </ul>

                  <div className="mt-5">
                    <a
                      href={loc.directionsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full border border-[#dfd2c1] bg-[#f8f3ea] px-5 py-2 text-xs font-semibold text-[#4a3027] transition-colors hover:border-[#4a3027] hover:bg-[#4a3027] hover:text-[#f8f3ea]"
                    >
                      <span>Get Directions</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Frequently Asked Questions — Split Layout */}
      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-20">
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <div className="flex items-center gap-2.5">
              <span className="h-[1px] w-5 bg-[#c7855a]/70" />
              <span className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#c7855a]">
                Questions &amp; Answers
              </span>
            </div>
            <h2 className="mt-3 font-serif text-3xl leading-[1.15] text-[#29221f] sm:text-4xl">
              Frequently Asked Questions
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#6b5850]">
              Find quick answers to common questions about ordering, delivery,
              ingredients, events and more.
            </p>
            <Croissant
              aria-hidden="true"
              className="mt-8 hidden h-16 w-16 stroke-[1.2] text-[#c7855a]/45 lg:block"
            />
          </div>

          <div className="lg:col-span-8">
            <FAQAccordion items={FAQS} />
          </div>
        </div>
      </section>
    </div>
  );
}
