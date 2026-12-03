"use client";

import React from "react";
import { PRODUCT_CATEGORIES } from "@/data/products";
import { ProductCategory } from "@/types/bakery";
import { cn } from "@/lib/format";

interface CategoryFilterProps {
  activeCategory: ProductCategory | "All";
  onSelectCategory: (category: ProductCategory | "All") => void;
  counts?: Record<string, number>;
}

export function CategoryFilter({
  activeCategory,
  onSelectCategory,
  counts,
}: CategoryFilterProps) {
  const categories: Array<ProductCategory | "All"> = [
    "All",
    ...PRODUCT_CATEGORIES,
  ];

  return (
    <div
      role="tablist"
      aria-label="Product Categories"
      className="flex flex-wrap items-center gap-2"
    >
      {categories.map((category) => {
        const isActive = activeCategory === category;
        const count = counts?.[category];
        return (
          <button
            key={category}
            role="tab"
            type="button"
            aria-selected={isActive}
            onClick={() => onSelectCategory(category)}
            className={cn(
              "border px-4 py-2 text-xs font-medium uppercase tracking-[0.14em] transition-colors cursor-pointer",
              isActive
                ? "border-[#4a3027] bg-[#4a3027] text-[#f8f3ea]"
                : "border-[#dfd2c1] bg-[#f8f3ea] text-[#4a3027] hover:border-[#c7855a] hover:bg-[#efe5d8]"
            )}
          >
            <span>{category}</span>
            {typeof count === "number" && (
              <span
                className={cn(
                  "ml-2 text-[10px]",
                  isActive ? "text-[#c7855a]" : "text-[#6b5850]"
                )}
              >
                ({count})
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
