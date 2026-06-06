"use client";

import { useState } from "react";
import { ZoomIn } from "lucide-react";
import type { GalleryConfig } from "../../types";
import { cn } from "@/lib/utils";

export function GalleryBlock({
  images = [],
  config,
}: {
  images?: string[];
  config: GalleryConfig;
}) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const layout = config.layout ?? "grid";
  const thumbPos = config.thumbnailPosition ?? "bottom";

  if (images.length === 0) {
    return (
      <div className="flex aspect-square items-center justify-center rounded-xl border-2 border-dashed bg-muted/30 text-sm text-muted-foreground">
        No images
      </div>
    );
  }

  const current = images[selectedIndex] ?? images[0];

  if (layout === "carousel") {
    return (
      <div className={cn("space-y-3", thumbPos === "left" && "flex gap-3")}>
        <div className="relative aspect-square overflow-hidden rounded-xl border bg-muted">
          <img
            src={current}
            alt="Product"
            className="size-full object-cover"
          />
          {config.showZoom !== false ? (
            <button
              type="button"
              className="absolute right-3 top-3 rounded-full bg-background/80 p-2 shadow backdrop-blur transition-colors hover:bg-background"
            >
              <ZoomIn className="size-4" />
            </button>
          ) : null}
        </div>
        <div
          className={cn(
            "flex gap-2",
            thumbPos === "left"
              ? "flex-col"
              : "flex-row flex-wrap",
          )}
        >
          {images.slice(0, 6).map((src, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setSelectedIndex(i)}
              className={cn(
                "relative size-16 shrink-0 overflow-hidden rounded-lg border object-cover transition-all",
                selectedIndex === i
                  ? "ring-2 ring-primary ring-offset-2"
                  : "opacity-60 hover:opacity-100",
              )}
            >
              <img
                src={src}
                alt={`Thumbnail ${i + 1}`}
                className="size-full object-cover"
              />
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-3">
      {images.slice(0, 4).map((src, i) => (
        <div
          key={i}
          className="relative aspect-square overflow-hidden rounded-xl border bg-muted"
        >
          <img
            src={src}
            alt={`Product ${i + 1}`}
            className="size-full object-cover transition-transform hover:scale-105"
          />
        </div>
      ))}
    </div>
  );
}
