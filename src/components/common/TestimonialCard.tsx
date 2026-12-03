import React from "react";
import { Star } from "lucide-react";
import { Testimonial } from "@/types/bakery";

export function TestimonialCard({ testimonial }: { testimonial: Testimonial }) {
  return (
    <article className="group flex h-full flex-col justify-between border border-[#dfd2c1] bg-[#f8f3ea] p-7 transition-all duration-300 hover:border-[#c7855a] hover:bg-[#4a3027] hover:shadow-[0_14px_34px_rgba(74,48,39,0.14)] sm:p-8">
      <div>
        <div
          className="mb-5 flex gap-1 text-[#c7855a]"
          aria-label={`${testimonial.rating} out of 5 stars`}
        >
          {Array.from({ length: testimonial.rating }).map((_, i) => (
            <Star key={i} className="h-3.5 w-3.5 fill-current" />
          ))}
        </div>
        <blockquote className="font-serif text-lg leading-relaxed text-[#29221f] transition-colors duration-300 group-hover:text-[#f8f3ea]">
          &ldquo;{testimonial.quote}&rdquo;
        </blockquote>
      </div>

      <footer className="mt-7 border-t border-[#dfd2c1] pt-4 transition-colors duration-300 group-hover:border-[#efe5d8]/20">
        <p className="text-sm font-semibold text-[#29221f] transition-colors duration-300 group-hover:text-[#f8f3ea]">
          {testimonial.author}
        </p>
        <p className="mt-0.5 text-xs text-[#6b5850] transition-colors duration-300 group-hover:text-[#efe5d8]/80">
          {testimonial.role} · {testimonial.location}
        </p>
      </footer>
    </article>
  );
}
