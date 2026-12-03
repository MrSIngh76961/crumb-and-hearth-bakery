"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { SectionHeading } from "@/components/common/SectionHeading";

const SPECIALTIES = [
  {
    title: "Wild-Leavened Sourdough",
    category: "Artisan Breads",
    description:
      "36-hour cold-fermented loaves milled from organic Red Fife, Khorasan, and dark rye.",
    image:
      "https://images.unsplash.com/photo-1549931319-a545dcf3bc73?auto=format&fit=crop&w=1200&q=85",
  },
  {
    title: "French Viennoiserie",
    category: "Croissants & Pastries",
    description:
      "Delicate 27-layer laminated pastries folded with Charentes-Poitou AOP cultured butter.",
    image:
      "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=1200&q=85",
  },
  {
    title: "Celebration Tortes & Tarts",
    category: "Cakes",
    description:
      "Balanced European entremets featuring Piedmont hazelnuts, Valrhona cacao, and seasonal fruit.",
    image:
      "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=1200&q=85",
  },
];

export function SpecialtiesSection() {
  return (
    <section className="border-y border-[#dfd2c1] bg-[#efe5d8]/55 py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading
          eyebrow="Our Specialties"
          title="Three Pillars of the Bakehouse"
          description="Every morning begins at 3:30 AM with three distinct craft disciplines under one roof."
          align="center"
        />

        <div className="mt-14 grid grid-cols-1 gap-8 md:grid-cols-3">
          {SPECIALTIES.map((item, idx) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.45, delay: idx * 0.08 }}
            >
              <Link
                href={`/menu?category=${encodeURIComponent(item.category)}`}
                className="group block border border-[#dfd2c1] bg-[#f8f3ea] transition-all duration-300 hover:border-[#c7855a] hover:bg-[#4a3027] hover:shadow-[0_14px_34px_rgba(74,48,39,0.14)]"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#efe5d8]">
                  <Image
                    src={item.image}
                    alt={item.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                  />
                </div>
                <div className="p-7">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#c7855a]">
                      0{idx + 1} · {item.category}
                    </span>
                    <ArrowUpRight className="h-4 w-4 text-[#6b5850] transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#c7855a]" />
                  </div>
                  <h3 className="mt-3 font-serif text-2xl text-[#29221f] transition-colors duration-300 group-hover:text-[#f8f3ea]">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#6b5850] transition-colors duration-300 group-hover:text-[#efe5d8]/80">
                    {item.description}
                  </p>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
