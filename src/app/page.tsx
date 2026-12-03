import React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ChefHat,
  Heart,
  MapPin,
  ShoppingBag,
  Star,
  Wheat,
} from "lucide-react";
import { PRODUCTS } from "@/data/products";
import { LOCATIONS } from "@/data/locations";
import { TESTIMONIALS } from "@/data/testimonials";
import { HeroSection } from "@/components/home/HeroSection";
import { FeaturedProductsSection } from "@/components/home/FeaturedProductsSection";
import { BrandStorySection } from "@/components/home/BrandStorySection";
import { HomeNewsletter } from "@/components/home/HomeNewsletter";

const HERO_BENEFITS = [
  {
    icon: Wheat,
    title: "Premium Ingredients",
    subtitle: "Locally and ethically sourced",
  },
  {
    icon: ChefHat,
    title: "Baked Fresh Daily",
    subtitle: "From our artisan kitchen",
  },
  {
    icon: ShoppingBag,
    title: "Pickup & Delivery",
    subtitle: "Your way, anytime",
  },
  {
    icon: Heart,
    title: "Loved by Our Community",
    subtitle: "5,000+ happy customers",
  },
];

const SHOP_CATEGORIES = [
  {
    title: "Artisan Breads",
    image:
      "https://images.unsplash.com/photo-1586444248902-2f64eddc13df?auto=format&fit=crop&w=800&q=80",
  },
  {
    title: "Croissants & Pastries",
    image:
      "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=800&q=80",
  },
  {
    title: "Cakes",
    image:
      "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=800&q=80",
  },
  {
    title: "Cookies",
    image:
      "https://images.unsplash.com/photo-1499636136210-6f4ee915583e?auto=format&fit=crop&w=800&q=80",
  },
  {
    title: "Desserts",
    image:
      "https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=800&q=80",
  },
  {
    title: "Beverages",
    image:
      "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=800&q=80",
  },
];

export default function HomePage() {
  const featuredProducts = PRODUCTS.filter(
    (p) => p.bestSeller || p.featured
  );

  return (
    <div className="bg-[#f8f3ea] text-[#29221f]">
      {/* 1. Luxury Bakery Hero */}
      <HeroSection />

      {/* 2. Four Benefit Highlights */}
      <section className="mx-auto max-w-7xl px-5 pb-12 pt-6 sm:px-8">
        <div className="grid grid-cols-1 gap-6 border-b border-[#dfd2c1] pb-10 sm:grid-cols-2 lg:grid-cols-4">
          {HERO_BENEFITS.map(({ icon: Icon, title, subtitle }) => (
            <div key={title} className="flex items-center gap-3.5">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#dfd2c1] bg-[#efe5d8]/70 text-[#c7855a]">
                <Icon className="h-5 w-5" />
              </span>
              <div>
                <p className="font-serif text-base font-semibold text-[#29221f]">
                  {title}
                </p>
                <p className="text-xs text-[#6b5850]">{subtitle}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Visual Shop by Category Section */}
      <section className="mx-auto max-w-7xl px-5 py-10 sm:px-8">
        <div className="text-center">
          <div className="flex items-center justify-center gap-3">
            <span className="h-[1px] w-10 bg-[#c7855a]/60" />
            <span className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#c7855a]">
              Explore Our Range
            </span>
            <span className="h-[1px] w-10 bg-[#c7855a]/60" />
          </div>
          <h2 className="mt-2 font-serif text-3xl text-[#29221f] sm:text-4xl">
            Shop by Category
          </h2>
        </div>

        <div className="mt-12 grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 lg:grid-cols-6">
          {SHOP_CATEGORIES.map((cat) => (
            <Link
              key={cat.title}
              href={`/menu?category=${encodeURIComponent(cat.title)}`}
              className="group relative flex flex-col rounded-2xl border border-[#dfd2c1] bg-[#f8f3ea] px-2.5 pb-3 pt-6 text-center shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#c7855a] hover:bg-[#4a3027] hover:shadow-[0_14px_32px_rgba(74,48,39,0.14)]"
            >
              <span className="absolute -top-3.5 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-full border border-[#dfd2c1] bg-[#f8f3ea] px-3 py-1 font-serif text-xs font-medium text-[#29221f] shadow-xs transition-colors duration-300 group-hover:border-[#c7855a] group-hover:bg-[#c7855a] group-hover:text-[#f8f3ea]">
                {cat.title}
              </span>
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#efe5d8]">
                <Image
                  src={cat.image}
                  alt={cat.title}
                  fill
                  sizes="(max-width: 640px) 45vw, (max-width: 1024px) 30vw, 16vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <span className="mt-2.5 inline-flex items-center justify-center text-[#c7855a] transition-transform group-hover:translate-x-1">
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. Featured Creations (4-Column Grid with Wishlist & Add to Cart) */}
      <FeaturedProductsSection products={featuredProducts} />

      {/* 5. Editorial Bakery Story with Chef Photo & Statistics */}
      <BrandStorySection />

      {/* 6. Customer Testimonials */}
      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-20">
        <div className="text-center">
          <div className="flex items-center justify-center gap-3">
            <span className="h-[1px] w-10 bg-[#c7855a]/60" />
            <span className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#c7855a]">
              What Our Customers Say
            </span>
            <span className="h-[1px] w-10 bg-[#c7855a]/60" />
          </div>
          <h2 className="mt-2 font-serif text-3xl text-[#29221f] sm:text-4xl">
            Loved by Our Customers
          </h2>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-x-6 gap-y-10 md:grid-cols-3">
          {TESTIMONIALS.slice(0, 3).map((t) => (
            <article
              key={t.id}
              className="group relative flex flex-col justify-between rounded-2xl border border-[#dfd2c1] bg-[#fcf9f3] px-7 pb-7 pt-9 shadow-sm transition-all duration-300 hover:border-[#c7855a] hover:bg-[#4a3027] hover:shadow-[0_16px_36px_rgba(74,48,39,0.14)]"
            >
              {/* Top-Border Author Pill */}
              <div className="absolute -top-4 left-6 z-10 flex items-center gap-2.5 rounded-full border border-[#dfd2c1] bg-[#f8f3ea] py-1 pl-1.5 pr-4 shadow-xs transition-colors group-hover:border-[#c7855a] group-hover:bg-[#c7855a]">
                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#4a3027] font-serif text-xs font-semibold text-[#f8f3ea]">
                  {t.author.charAt(0)}
                </div>
                <span className="text-xs font-semibold text-[#29221f] transition-colors group-hover:text-[#f8f3ea]">
                  {t.author}
                </span>
                <span className="text-[11px] text-[#6b5850] transition-colors group-hover:text-[#efe5d8]">
                  · {t.location}
                </span>
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <span
                    aria-hidden="true"
                    className="font-serif text-4xl leading-none text-[#c7855a]/60"
                  >
                    &ldquo;
                  </span>
                  <div
                    className="flex gap-1 text-[#c7855a]"
                    aria-label={`${t.rating} out of 5 stars`}
                  >
                    {Array.from({ length: t.rating }).map((_, i) => (
                      <Star key={i} className="h-3.5 w-3.5 fill-current" />
                    ))}
                  </div>
                </div>
                <blockquote className="mt-3 text-sm italic leading-relaxed text-[#4a3027] transition-colors group-hover:text-[#f8f3ea]">
                  &ldquo;{t.quote}&rdquo;
                </blockquote>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 7. Two Premium Bakery Location Cards (Chocolate-Brown Showcase) */}
      <section className="bg-[#3f2820] py-14 text-[#f8f3ea]">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-5 sm:px-8 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#c7855a]">
              Visit Us
            </p>
            <h2 className="mt-2 font-serif text-3xl text-[#f8f3ea] sm:text-4xl">
              Our Bakery Locations
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#efe5d8]/80">
              Stop by, say hello, and enjoy warm hearth bakes at either of our
              locations.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-8">
            {LOCATIONS.map((loc) => (
              <Link
                key={loc.id}
                href="/contact"
                className="group flex items-center gap-4 rounded-2xl border border-[#efe5d8]/15 bg-[#2d1c16] p-3.5 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#c7855a] hover:bg-[#4a3027]"
              >
                <div className="relative h-24 w-28 shrink-0 overflow-hidden rounded-xl bg-[#29221f]">
                  <Image
                    src={loc.image}
                    alt={loc.alt}
                    fill
                    sizes="120px"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-[#c7855a]" />
                    <h3 className="truncate font-serif text-base text-[#f8f3ea]">
                      {loc.name}
                    </h3>
                  </div>
                  <p className="mt-1 truncate text-xs text-[#efe5d8]/75">
                    {loc.address}, {loc.cityStateZip}
                  </p>
                  <p className="mt-1 text-[11px] text-[#efe5d8]/65">
                    {loc.hours[0].days}: {loc.hours[0].time}
                  </p>
                </div>
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#c7855a] text-[#f8f3ea] transition-transform group-hover:translate-x-0.5">
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Stay in the Loop Newsletter */}
      <HomeNewsletter />
    </div>
  );
}
