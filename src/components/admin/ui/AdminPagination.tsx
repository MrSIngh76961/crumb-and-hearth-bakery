"use client";

import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/format";

interface AdminPaginationProps {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  pageSize: number;
  label?: string;
  onPageChange: (page: number) => void;
}

export function AdminPagination({
  currentPage,
  totalPages,
  totalItems,
  pageSize,
  label = "items",
  onPageChange,
}: AdminPaginationProps) {
  if (totalItems === 0) return null;

  return (
    <div className="flex flex-col items-center justify-between gap-3 border-t border-[#E5D8C8] bg-[#F8F3EA]/50 px-5 py-3.5 text-xs text-[#85776E] sm:flex-row">
      <p>
        Showing{" "}
        <span className="font-semibold text-[#35251F]">
          {(currentPage - 1) * pageSize + 1}
        </span>
        –
        <span className="font-semibold text-[#35251F]">
          {Math.min(currentPage * pageSize, totalItems)}
        </span>{" "}
        of <span className="font-semibold text-[#35251F]">{totalItems}</span>{" "}
        {label}
      </p>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          disabled={currentPage <= 1}
          onClick={() => onPageChange(Math.max(1, currentPage - 1))}
          aria-label="Previous page"
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5D8C8] bg-[#FFFCF7] text-[#35251F] transition-colors hover:border-[#C7855A] disabled:opacity-40 cursor-pointer"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        {Array.from({ length: totalPages }).map((_, idx) => {
          const page = idx + 1;
          return (
            <button
              key={page}
              type="button"
              onClick={() => onPageChange(page)}
              className={cn(
                "h-8 min-w-8 rounded-lg border px-2 text-xs font-semibold transition-colors cursor-pointer",
                currentPage === page
                  ? "border-[#4A3027] bg-[#4A3027] text-[#F8F3EA]"
                  : "border-[#E5D8C8] bg-[#FFFCF7] text-[#35251F] hover:border-[#C7855A]"
              )}
            >
              {page}
            </button>
          );
        })}

        <button
          type="button"
          disabled={currentPage >= totalPages}
          onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
          aria-label="Next page"
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5D8C8] bg-[#FFFCF7] text-[#35251F] transition-colors hover:border-[#C7855A] disabled:opacity-40 cursor-pointer"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
