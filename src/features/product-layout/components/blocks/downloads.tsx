import { Download } from "lucide-react";
import type { DownloadsConfig } from "../../types";
import { Button } from "@/components/ui/button";

const FALLBACK_DOWNLOADS = [
  { name: "Product Datasheet", description: "PDF, 2.4 MB" },
  { name: "User Manual", description: "PDF, 8.1 MB" },
  { name: "Compliance Certificate", description: "PDF, 0.5 MB" },
];

export function DownloadsBlock({ config }: { config: DownloadsConfig }) {
  const showDesc = config.showDescription !== false;
  const items = config.items?.length ? config.items : FALLBACK_DOWNLOADS;

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold tracking-tight">Downloads</h2>
      <div className="divide-y rounded-xl border bg-card">
        {items.map((item, i) => (
          <div
            key={i}
            className="flex items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-muted/30"
          >
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium">{item.name}</p>
              {showDesc && item.description ? (
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {item.description}
                </p>
              ) : null}
            </div>
            <Button size="sm" variant="ghost" className="shrink-0">
              <Download className="size-4" />
              <span className="ml-1.5 text-xs">Download</span>
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}
