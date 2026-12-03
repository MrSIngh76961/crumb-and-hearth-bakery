"use client";

import React, { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  ChefHat,
  Flame,
  Heart,
  MapPin,
  ShoppingBag,
  Truck,
  Wheat,
} from "lucide-react";
import { ABOUT_GALLERY, TEAM_MEMBERS } from "@/data/about";
import { LOCATIONS } from "@/data/locations";

const WHY_CHOOSE_ITEMS = [
  {
    icon: Wheat,
    title: "Premium Ingredients",
    description:
      "We use stone-milled organic heritage flours, French AOP cultured butter, and single-origin cacao for unmistakable depth.",
  },
  {
    icon: ChefHat,
    title: "Handcrafted Daily",
    description:
      "Small-batch loaves and 27-layer pastries shaped by hand before dawn—never rushed, never frozen.",
  },
  {
    icon: Heart,
    title: "A Warm Experience",
    description:
      "More than a bakery—a neighborhood sanctuary to slow down, share a warm loaf, and feel at home.",
  },
];

const OVEN_SPECIALTIES = [
  {
    title: "Artisan Breads",
    image:
      "https://images.unsplash.com/photo-1586444248902-2f64eddc13df?auto=format&fit=crop&w=1200&q=85",
  },
  {
    title: "Croissants & Pastries",
    image:
      "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=1200&q=85",
  },
  {
    title: "Cakes",
    image:
      "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=1200&q=85",
  },
  {
    title: "Cookies",
    image:
      "https://images.unsplash.com/photo-1499636136210-6f4ee915583e?auto=format&fit=crop&w=1200&q=85",
  },
  {
    title: "Beverages",
    image:
      "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=1200&q=85",
  },
];

export function AboutExperience() {
  const carouselRef = useRef<HTMLDivElement>(null);

  const scrollSpecialties = (direction: "prev" | "next") => {
    if (!carouselRef.current) return;
    const offset = direction === "next" ? 320 : -320;
    carouselRef.current.scrollBy({ left: offset, behavior: "smooth" });
  };

  return (
    <div className="bg-[#f8f3ea] text-[#29221f]">
      {/* 1. Editorial Dark Hero */}
      <section className="relative bg-[#29221f] pb-6 sm:pb-0">
        <div className="relative min-h-[540px] w-full overflow-hidden sm:min-h-[600px]">
          <Image
            src="/about%20hero.png"
            alt="Artisan baker shaping dough by hand in a warm oven-lit bakehouse"
            fill
            priority
            sizes="100vw"
            className="object-cover object-right md:object-center"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#29221f]/88 via-[#29221f]/50 to-[#29221f]/15"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#29221f]/75 via-transparent to-[#29221f]/25"
          />

          <div className="relative z-10 mx-auto flex min-h-[540px] max-w-7xl flex-col justify-center px-5 pb-16 pt-16 sm:min-h-[600px] sm:px-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: "easeOut" }}
              className="max-w-xl"
            >
              <div className="flex items-center gap-3">
                <span className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#efe5d8]/85">
                  Artisan Bakery
                </span>
                <span className="h-[1px] w-14 bg-[#c7855a]/70" />
              </div>

              <h1 className="mt-4 font-serif text-4xl leading-[1.08] tracking-tight text-[#f8f3ea] sm:text-5xl lg:text-[3.75rem]">
                Baked with Passion, Shared with{" "}
                <span className="text-[#c7855a]">Love.</span>
              </h1>

              <p className="mt-5 max-w-md text-sm leading-relaxed text-[#efe5d8]/85 sm:text-base">
                Freshly baked sourdoughs, laminated pastries, and handcrafted
                treats—made daily with stone-milled grains and unhurried care.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link
                  href="/menu"
                  className="inline-flex items-center gap-2 rounded-full bg-[#c7855a] px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#f8f3ea] transition-colors hover:bg-[#b57348]"
                >
                  Explore Our Menu <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href="/order"
                  className="inline-flex items-center gap-2 rounded-full border border-[#efe5d8]/45 bg-[#29221f]/60 px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#f8f3ea] backdrop-blur-sm transition-colors hover:border-[#f8f3ea] hover:bg-[#29221f]"
                >
                  <ShoppingBag className="h-3.5 w-3.5 text-[#c7855a]" />
                  Order Online
                </Link>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Bottom-Border Straddling Highlights */}
        <div className="relative z-20 mx-auto -mt-5 max-w-5xl px-5 sm:px-8">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="flex items-center justify-center gap-2.5 rounded-full border border-[#dfd2c1] bg-[#f8f3ea] px-5 py-2.5 shadow-md">
              <Wheat className="h-4 w-4 shrink-0 text-[#c7855a]" />
              <span className="text-xs font-semibold tracking-wide text-[#29221f]">
                Fresh Ingredients
              </span>
            </div>
            <div className="flex items-center justify-center gap-2.5 rounded-full border border-[#dfd2c1] bg-[#f8f3ea] px-5 py-2.5 shadow-md">
              <Flame className="h-4 w-4 shrink-0 text-[#c7855a]" />
              <span className="text-xs font-semibold tracking-wide text-[#29221f]">
                Baked Daily
              </span>
            </div>
            <div className="flex items-center justify-center gap-2.5 rounded-full border border-[#dfd2c1] bg-[#f8f3ea] px-5 py-2.5 shadow-md">
              <Truck className="h-4 w-4 shrink-0 text-[#c7855a]" />
              <span className="text-xs font-semibold tracking-wide text-[#29221f]">
                Pickup &amp; Delivery
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Our Story — Split Editorial Composition */}
      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:py-24">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-6"
          >
            <div className="flex items-center gap-3">
              <span className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#c7855a]">
                Our Story
              </span>
              <span className="h-[1px] w-12 bg-[#c7855a]/60" />
            </div>

            <h2 className="mt-3 font-serif text-3xl leading-[1.15] text-[#29221f] sm:text-4xl lg:text-[2.65rem]">
              A Neighborhood Bakery with a Big Heart
            </h2>

            <p className="mt-5 text-base leading-relaxed text-[#6b5850]">
              Crumb &amp; Hearth was born from a simple love for honest,
              handcrafted baking. What started as a single granite hearth on
              Bleecker Street carrying a 14-year-old Lyon mother levain has
              grown into a beloved neighborhood destination for wild-fermented
              breads, indulgent pastries, and warm hospitality.
            </p>

            <p className="mt-4 font-serif text-lg italic text-[#c7855a]">
              The Crumb &amp; Hearth Team ♥
            </p>

            <div className="mt-7">
              <Link
                href="/menu"
                className="inline-flex items-center gap-2 rounded-full border border-[#4a3027]/40 px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#4a3027] transition-colors hover:border-[#4a3027] hover:bg-[#4a3027] hover:text-[#f8f3ea]"
              >
                Explore Menu <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.55 }}
            className="lg:col-span-6"
          >
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-[#dfd2c1] bg-[#efe5d8] shadow-[0_20px_50px_rgba(74,48,39,0.12)]">
              <Image
                src="https://images.unsplash.com/photo-1549931319-a545dcf3bc73?auto=format&fit=crop&w=1200&q=85"
                alt="Hand-scored artisan sourdough boule resting on linen with golden wheat"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </motion.div>
        </div>
      </section>

      {/* 3. Why Choose Crumb & Hearth — 3 Elevated Cards */}
      <section className="relative overflow-hidden border-y border-[#dfd2c1]/80 bg-[#29221f] py-20 sm:py-24">
        <Image
          src="/why%20choose%20us%20BG.png"
          alt="Warm artisan bakery kitchen and hearth atmosphere"
          fill
          sizes="100vw"
          className="object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[#29221f]/68"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#29221f]/45 via-transparent to-[#29221f]/55"
        />

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.55, ease: "easeOut" }}
          className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8"
        >
          <div className="flex items-center justify-center gap-4">
            <span className="h-[1px] w-12 bg-[#c7855a]/80 sm:w-20" />
            <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#f8f3ea]">
              Why Choose Crumb &amp; Hearth
            </p>
            <span className="h-[1px] w-12 bg-[#c7855a]/80 sm:w-20" />
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {WHY_CHOOSE_ITEMS.map(({ icon: Icon, title, description }, idx) => (
              <motion.article
                key={title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.45, delay: idx * 0.08 }}
                className="group flex flex-col items-center rounded-2xl border border-[#efe5d8]/50 bg-[#f8f3ea]/92 px-7 py-9 text-center shadow-[0_14px_38px_rgba(25,16,12,0.28)] backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#c7855a] hover:bg-[#4a3027] hover:shadow-[0_18px_42px_rgba(25,16,12,0.4)]"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#efe5d8] text-[#c7855a] transition-colors duration-300 group-hover:bg-[#c7855a] group-hover:text-[#f8f3ea]">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="mt-5 font-serif text-xl text-[#29221f] transition-colors duration-300 group-hover:text-[#f8f3ea]">
                  {title}
                </h3>
                <p className="mt-2.5 max-w-xs text-sm leading-relaxed text-[#6b5850] transition-colors duration-300 group-hover:text-[#efe5d8]/85">
                  {description}
                </p>
              </motion.article>
            ))}
          </div>
        </motion.div>
      </section>

      {/* 4. Our Specialties — Fresh from Our Oven */}
      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <span className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#c7855a]">
                Our Specialties
              </span>
              <span className="h-[1px] w-10 bg-[#c7855a]/60" />
            </div>
            <h2 className="mt-2 font-serif text-3xl text-[#29221f] sm:text-4xl">
              Fresh from Our Oven
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollSpecialties("prev")}
              aria-label="Scroll specialties left"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#dfd2c1] bg-[#f8f3ea] text-[#4a3027] transition-colors hover:border-[#4a3027] hover:bg-[#4a3027] hover:text-[#f8f3ea] cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollSpecialties("next")}
              aria-label="Scroll specialties right"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#dfd2c1] bg-[#f8f3ea] text-[#4a3027] transition-colors hover:border-[#4a3027] hover:bg-[#4a3027] hover:text-[#f8f3ea] cursor-pointer"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div
          ref={carouselRef}
          className="mt-10 flex gap-5 overflow-x-auto pb-2 lg:grid lg:grid-cols-5 lg:overflow-visible"
        >
          {OVEN_SPECIALTIES.map((item) => (
            <Link
              key={item.title}
              href={`/menu?category=${encodeURIComponent(item.title)}`}
              className="group min-w-[220px] flex-1 overflow-hidden rounded-2xl border border-[#dfd2c1] bg-[#f8f3ea] shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#c7855a] hover:bg-[#4a3027] hover:shadow-[0_16px_36px_rgba(74,48,39,0.16)] lg:min-w-0"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#efe5d8]">
                <Image
                  src={item.image}
                  alt={item.title}
                  fill
                  sizes="(max-width: 1024px) 240px, 20vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </div>
              <div className="px-4 py-4 text-center">
                <h3 className="font-serif text-base text-[#29221f] transition-colors duration-300 group-hover:text-[#f8f3ea]">
                  {item.title}
                </h3>
                <span className="mt-1 inline-flex items-center text-xs text-[#c7855a] transition-transform group-hover:translate-x-1">
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 5. Meet Our Bakers — Rich Chocolate-Brown Section */}
      <section className="relative overflow-hidden bg-[#3f2820] py-20 text-[#f8f3ea] sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-xl">
              <div className="flex items-center gap-3">
                <span className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#c7855a]">
                  The People Behind the Bakes
                </span>
                <span className="h-[1px] w-12 bg-[#c7855a]/60" />
              </div>
              <h2 className="mt-3 font-serif text-3xl text-[#f8f3ea] sm:text-4xl">
                Meet Our Bakers
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#efe5d8]/80 sm:text-base">
                A passionate team of boulangers, pastry chefs, and coffee
                artisans bringing the Crumb &amp; Hearth experience to life
                every morning.
              </p>
            </div>
            <Wheat
              aria-hidden="true"
              className="hidden h-12 w-12 text-[#c7855a]/30 md:block"
            />
          </div>

          <div className="mt-16 grid grid-cols-1 gap-x-7 gap-y-10 md:grid-cols-3">
            {TEAM_MEMBERS.map((member, idx) => (
              <motion.article
                key={member.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.45, delay: idx * 0.08 }}
                className="group relative rounded-2xl border border-[#efe5d8]/15 bg-[#2d1c16] pt-5 shadow-xl transition-all duration-300 hover:-translate-y-1 hover:border-[#c7855a] hover:bg-[#4a3027]"
              >
                <div className="absolute -top-4 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded-full border border-[#c7855a] bg-[#2d1c16] px-4 py-1 text-center shadow-md transition-colors group-hover:bg-[#c7855a]">
                  <span className="font-serif text-sm text-[#f8f3ea]">
                    {member.name}
                  </span>
                  <span className="ml-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#c7855a] transition-colors group-hover:text-[#f8f3ea]">
                    · {member.role}
                  </span>
                </div>

                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-t-xl bg-[#29221f]">
                  <Image
                    src={member.image}
                    alt={member.name}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover transition-transform duration-700 hover:scale-105"
                  />
                </div>
                <div className="px-6 py-5 text-center">
                  <p className="text-xs leading-relaxed text-[#efe5d8]/80">
                    {member.bio}
                  </p>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* 6. A Peek Inside Our World — 4-Column Gallery */}
      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:py-24">
        <div className="text-center">
          <div className="flex items-center justify-center gap-3">
            <span className="h-[1px] w-10 bg-[#c7855a]/60" />
            <span className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#c7855a]">
              Our Bakery
            </span>
            <span className="h-[1px] w-10 bg-[#c7855a]/60" />
          </div>
          <h2 className="mt-3 font-serif text-3xl text-[#29221f] sm:text-4xl">
            A Peek Inside Our World
          </h2>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {ABOUT_GALLERY.map((item) => (
            <figure
              key={item.caption}
              className="group overflow-hidden rounded-2xl border border-[#dfd2c1] bg-[#efe5d8] shadow-sm transition-all duration-300 hover:border-[#c7855a] hover:shadow-[0_14px_34px_rgba(74,48,39,0.12)]"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden">
                <Image
                  src={item.src}
                  alt={item.alt}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </div>
              <figcaption className="bg-[#f8f3ea] px-4 py-3 text-center text-xs text-[#6b5850] transition-colors duration-300 group-hover:bg-[#4a3027] group-hover:text-[#f8f3ea]">
                {item.caption}
              </figcaption>
            </figure>
          ))}
        </div>

        <div className="mt-10 text-center">
          <Link
            href="/menu"
            className="inline-flex items-center gap-2 rounded-full bg-[#4a3027] px-7 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#f8f3ea] transition-colors hover:bg-[#37221b]"
          >
            Explore Full Menu <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>

      {/* 7. Visit Our Bakeries — Dark Chocolate Split Banner */}
      <section className="relative overflow-hidden bg-[#3f2820] text-[#f8f3ea]">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center lg:grid-cols-12">
          <div className="relative z-10 px-5 py-16 sm:px-8 lg:col-span-7 lg:py-20">
            <h2 className="font-serif text-3xl text-[#f8f3ea] sm:text-4xl">
              Visit Our Bakeries
            </h2>
            <p className="mt-2.5 max-w-lg text-sm text-[#efe5d8]/80 sm:text-base">
              Stop by, say hello, and enjoy warm hearth bakes at either of our
              neighborhood locations.
            </p>

            <div className="mt-10 grid grid-cols-1 gap-x-4 gap-y-7 sm:grid-cols-2">
              {LOCATIONS.map((loc) => (
                <Link
                  key={loc.id}
                  href="/contact"
                  className="group relative rounded-xl border border-[#efe5d8]/15 bg-[#2d1c16]/85 px-5 pb-5 pt-6 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#c7855a] hover:bg-[#4a3027]"
                >
                  <span className="absolute -top-3.5 left-4 z-10 inline-flex items-center gap-1.5 rounded-full border border-[#c7855a] bg-[#2d1c16] px-3.5 py-1 font-serif text-sm text-[#f8f3ea] shadow-sm transition-colors group-hover:bg-[#c7855a]">
                    <MapPin className="h-3.5 w-3.5 text-[#c7855a] transition-colors group-hover:text-[#f8f3ea]" />
                    {loc.name}
                  </span>
                  <p className="text-xs text-[#efe5d8]/80">
                    {loc.address}, {loc.cityStateZip}
                  </p>
                  <p className="mt-2 text-[11px] text-[#efe5d8]/65">
                    {loc.hours[0].days}: {loc.hours[0].time}
                  </p>
                </Link>
              ))}
            </div>
          </div>

          <div className="relative min-h-[260px] w-full lg:col-span-5 lg:min-h-[360px]">
            <Image
              src="https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=1200&q=85"
              alt="Golden flaky croissants fresh from the Crumb & Hearth oven"
              fill
              sizes="(max-width: 1024px) 100vw, 42vw"
              className="object-cover"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-r from-[#3f2820] via-[#3f2820]/30 to-transparent"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
