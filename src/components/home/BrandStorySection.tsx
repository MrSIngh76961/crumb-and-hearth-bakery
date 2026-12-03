import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CakeSlice, Users, Wheat } from "lucide-react";

const STORY_STATS = [
  {
    icon: CakeSlice,
    value: "2,500+",
    label: "Bakes Every Week",
  },
  {
    icon: Wheat,
    value: "100%",
    label: "Quality Ingredients",
  },
  {
    icon: Users,
    value: "5,000+",
    label: "Happy Customers",
  },
];

export function BrandStorySection() {
  return (
    <section className="border-y border-[#dfd2c1]/80 bg-[#efe5d8]/45 py-16 sm:py-20">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-5 sm:px-8 lg:grid-cols-12">
        {/* Left Chef Photography */}
        <div className="lg:col-span-5">
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-[#dfd2c1] bg-[#efe5d8] shadow-[0_18px_45px_rgba(74,48,39,0.12)]">
            <Image
              src="https://images.unsplash.com/photo-1577219491135-ce391730fb2c?auto=format&fit=crop&w=1200&q=85"
              alt="Head baker finishing an artisan chocolate cake at Crumb & Hearth"
              fill
              sizes="(max-width: 1024px) 100vw, 42vw"
              className="object-cover"
            />
          </div>
        </div>

        {/* Center Editorial Story */}
        <div className="lg:col-span-4">
          <div className="flex items-center gap-3">
            <span className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#c7855a]">
              Our Story
            </span>
            <span className="h-[1px] w-10 bg-[#c7855a]/60" />
          </div>

          <h2 className="mt-3 font-serif text-3xl leading-[1.15] text-[#29221f] sm:text-4xl">
            A Neighborhood Bakery with a{" "}
            <span className="italic text-[#c7855a]">Big Heart.</span>
          </h2>

          <p className="mt-4 text-sm leading-relaxed text-[#6b5850]">
            Crumb &amp; Hearth was born from a simple love for honest,
            handcrafted baking. What started as a single stone hearth on
            Bleecker Street has grown into a beloved neighborhood destination
            for wild-fermented breads, laminated pastries, and warm welcoming
            spaces.
          </p>

          <div className="mt-6">
            <Link
              href="/about"
              className="inline-flex items-center gap-2 rounded-full border border-[#4a3027]/40 bg-[#f8f3ea] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#4a3027] transition-colors hover:border-[#4a3027] hover:bg-[#4a3027] hover:text-[#f8f3ea]"
            >
              Our Story <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* Right Statistics Column */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:col-span-3 lg:grid-cols-1">
          {STORY_STATS.map(({ icon: Icon, value, label }) => (
            <div
              key={label}
              className="group flex items-center gap-4 rounded-2xl border border-[#dfd2c1] bg-[#f8f3ea] p-4 transition-all duration-300 hover:border-[#c7855a] hover:bg-[#4a3027]"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#efe5d8] text-[#c7855a] transition-colors group-hover:bg-[#c7855a] group-hover:text-[#f8f3ea]">
                <Icon className="h-5 w-5" />
              </span>
              <div>
                <p className="font-serif text-2xl font-semibold text-[#29221f] transition-colors group-hover:text-[#f8f3ea]">
                  {value}
                </p>
                <p className="text-xs text-[#6b5850] transition-colors group-hover:text-[#efe5d8]/80">
                  {label}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
