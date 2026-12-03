import React from "react";
import { cn } from "@/lib/format";

interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  light?: boolean;
  className?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  light = false,
  className,
}: SectionHeadingProps) {
  return (
    <div
      className={cn(
        align === "center" ? "mx-auto max-w-2xl text-center" : "max-w-2xl",
        className
      )}
    >
      {eyebrow && (
        <p
          className={cn(
            "mb-3 text-[11px] font-semibold uppercase tracking-[0.24em]",
            light ? "text-[#c7855a]" : "text-[#c7855a]"
          )}
        >
          {eyebrow}
        </p>
      )}
      <h2
        className={cn(
          "font-serif text-3xl leading-[1.15] tracking-tight sm:text-4xl lg:text-[2.75rem]",
          light ? "text-[#f8f3ea]" : "text-[#29221f]"
        )}
      >
        {title}
      </h2>
      {description && (
        <p
          className={cn(
            "mt-4 text-base leading-relaxed sm:text-[17px]",
            light ? "text-[#efe5d8]/85" : "text-[#6b5850]"
          )}
        >
          {description}
        </p>
      )}
    </div>
  );
}
