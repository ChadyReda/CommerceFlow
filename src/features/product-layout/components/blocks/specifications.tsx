import { cn } from "@/lib/utils";
import type { SpecificationsConfig } from "../../types";
import type { FieldMeta } from "@/features/form-designer/types";

export function SpecificationsBlock({
  customFields,
  typeFields,
  config,
}: {
  customFields: Record<string, unknown>;
  typeFields: FieldMeta[];
  config: SpecificationsConfig;
}) {
  const cols = config.columns ?? 2;
  const showEmpty = config.showEmpty ?? false;
  const selectedFields = config.fields?.length ? config.fields : null;

  let specs = typeFields
    .map((f) => ({
      label: f.name,
      slug: f.slug,
      value: customFields[f.slug],
    }))
    .filter((s) => showEmpty || (s.value !== undefined && s.value !== null && s.value !== ""));

  if (selectedFields) {
    specs = specs.filter((s) => selectedFields.includes(s.slug));
  }

  if (specs.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">No specifications.</p>
    );
  }

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold tracking-tight">Specifications</h2>
      <div
        className={cn(
          "grid gap-3",
          cols === 1
            ? "grid-cols-1"
            : cols === 2
              ? "grid-cols-1 sm:grid-cols-2"
              : "grid-cols-1 sm:grid-cols-2 md:grid-cols-3",
        )}
      >
        {specs.map((s) => (
          <div
            key={s.label}
            className="flex flex-col gap-1 rounded-lg border bg-card px-4 py-3"
          >
            <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              {s.label}
            </span>
            <span className="text-sm font-medium">
              {String(s.value ?? "\u2014")}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
