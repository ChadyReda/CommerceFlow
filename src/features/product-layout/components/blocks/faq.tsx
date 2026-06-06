"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import type { FAQConfig } from "../../types";
import { cn } from "@/lib/utils";

const FALLBACK_ITEMS: { q: string; a: string }[] = [
  {
    q: "What is the warranty period?",
    a: "This product comes with a standard 1-year manufacturer warranty covering defects in materials and workmanship.",
  },
  {
    q: "Does this product support international shipping?",
    a: "Yes, we ship to most countries worldwide. Shipping costs and delivery times vary by destination.",
  },
  {
    q: "Can I return this product?",
    a: "Returns are accepted within 30 days of purchase. The product must be in its original condition and packaging.",
  },
];

export function FAQBlock({ config }: { config: FAQConfig }) {
  const [openIndex, setOpenIndex] = useState<number | null>(
    config.accordion !== false ? null : 0,
  );

  const raw = config.items?.length ? config.items : FALLBACK_ITEMS;
  const items: { question: string; answer: string }[] = raw.map((i: { question?: string; answer?: string; q?: string; a?: string }) => ({
    question: i.question ?? i.q ?? "",
    answer: i.answer ?? i.a ?? "",
  }));

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold tracking-tight">Frequently Asked Questions</h2>
      <div className="divide-y rounded-xl border bg-card">
        {items.map((item, i) => {
          const isOpen = openIndex === i;
          return (
            <div key={i} className="group">
              <button
                type="button"
                onClick={() => setOpenIndex(isOpen ? null : i)}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-muted/50"
              >
                <span className="text-sm font-medium">{item.question}</span>
                <ChevronDown
                  className={cn(
                    "size-4 shrink-0 text-muted-foreground transition-transform duration-200",
                    isOpen && "rotate-180",
                  )}
                />
              </button>
              <div
                className={cn(
                  "overflow-hidden transition-all duration-200",
                  isOpen ? "max-h-96" : "max-h-0",
                )}
              >
                <div className="border-t px-5 pb-4 pt-3 text-sm leading-relaxed text-muted-foreground">
                  {item.answer}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
