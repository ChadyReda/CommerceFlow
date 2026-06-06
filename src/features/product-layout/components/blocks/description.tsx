"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import type { DescriptionConfig } from "../../types";
import { cn } from "@/lib/utils";

export function DescriptionBlock({
  description,
  config,
}: {
  description: string | null;
  config: DescriptionConfig;
}) {
  const [expanded, setExpanded] = useState(
    config.showFullByDefault ?? false,
  );
  const truncate = config.truncateLength ?? 300;

  if (!description) {
    return (
      <div className="rounded-xl border border-dashed bg-muted/30 px-5 py-8 text-center text-sm text-muted-foreground">
        No description provided.
      </div>
    );
  }

  const shouldTruncate = !expanded && description.length > truncate;
  const display = shouldTruncate
    ? description.slice(0, truncate) + "\u2026"
    : description;

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold tracking-tight">Description</h2>
      <div className="rounded-xl border bg-card p-6">
        <div
          className={cn(
            "prose prose-sm max-w-none text-muted-foreground",
            "prose-headings:text-foreground prose-a:text-primary",
            "prose-strong:text-foreground prose-code:text-foreground",
          )}
        >
          <div className="whitespace-pre-line text-sm leading-relaxed">
            {display}
          </div>
        </div>
        {description.length > truncate ? (
          <button
            type="button"
            onClick={() => setExpanded(!expanded)}
            className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary transition-colors hover:text-primary/80"
          >
            {expanded ? (
              <>Show less <ChevronUp className="size-4" /></>
            ) : (
              <>Read more <ChevronDown className="size-4" /></>
            )}
          </button>
        ) : null}
      </div>
    </div>
  );
}
