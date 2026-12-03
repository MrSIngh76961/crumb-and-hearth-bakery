"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { FAQItem } from "@/types/bakery";
import { cn } from "@/lib/format";

export function FAQAccordion({ items }: { items: FAQItem[] }) {
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null);

  return (
    <div className="overflow-hidden rounded-2xl border border-[#dfd2c1] bg-[#fcf9f3] divide-y divide-[#dfd2c1] shadow-[0_8px_28px_rgba(74,48,39,0.05)]">
      {items.map((item) => {
        const isOpen = openId === item.id;
        return (
          <div
            key={item.id}
            className={cn(
              "transition-colors duration-200",
              isOpen ? "bg-[#efe5d8]/45" : "hover:bg-[#efe5d8]/30"
            )}
          >
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpenId(isOpen ? null : item.id)}
              className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left cursor-pointer"
            >
              <span className="text-sm font-semibold text-[#29221f] sm:text-[15px]">
                {item.question}
              </span>
              <ChevronDown
                className={cn(
                  "h-4 w-4 shrink-0 text-[#6b5850] transition-transform duration-200",
                  isOpen && "rotate-180 text-[#c7855a]"
                )}
              />
            </button>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.22, ease: "easeOut" }}
                  className="overflow-hidden"
                >
                  <div className="px-6 pb-5 pt-0 text-xs leading-relaxed text-[#6b5850] sm:text-sm">
                    {item.answer}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
