"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

export interface FaqItem {
  question: string;
  answer: string;
}

export function FaqAccordion({ items }: { items: FaqItem[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="space-y-3">
      {items.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div
            key={item.question}
            className={`overflow-hidden rounded-2xl border transition-colors ${
              isOpen
                ? "border-[#FF7A24]/40 bg-[#172033]"
                : "border-white/[0.08] bg-[#111827] hover:border-white/15"
            }`}
          >
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? null : idx)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
            >
              <span className="font-display text-base font-bold text-[#F8FAFC]">
                {item.question}
              </span>
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border transition-transform ${
                  isOpen
                    ? "rotate-180 border-[#FF7A24]/40 bg-[#FF7A24]/15 text-[#FF7A24]"
                    : "border-white/10 bg-[#080D18] text-[#94A3B8]"
                }`}
              >
                <ChevronDown className="h-4 w-4" />
              </span>
            </button>
            {isOpen && (
              <div className="border-t border-white/[0.06] px-6 py-4 text-sm leading-relaxed text-[#94A3B8]">
                {item.answer}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
