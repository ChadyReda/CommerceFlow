"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ShoppingCart } from "lucide-react";
import type { ProductOptionsConfig } from "../../types";
import type { FieldMeta } from "@/features/form-designer/types";
import { Button } from "@/components/ui/button";
import { addToCartAction } from "@/features/storefront/add-to-cart-action";
import { useProductOptions } from "../product-options-context";

export function ProductOptionsBlock({
  productId,
  customFields,
  typeFields,
  config,
}: {
  productId: string;
  customFields: Record<string, unknown>;
  typeFields: FieldMeta[];
  config: ProductOptionsConfig;
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const { selectedOptions: selected, setSelectedOption: select, optionsErrors: errors, validateOptions } = useProductOptions();

  if (!config.fields?.length) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!validateOptions()) return;

    setPending(true);
    const fd = new FormData();
    fd.set("productId", productId);
    fd.set("options", JSON.stringify(selected));
    try {
      await addToCartAction(fd);
      router.refresh();
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 rounded-xl border bg-card p-6">
      <h2 className="text-xl font-bold tracking-tight">Options</h2>
      {config.fields.map((field) => {
        const meta = typeFields.find((f) => f.slug === field.slug);
        const fieldOptions = Array.isArray(meta?.options)
          ? (meta.options as { label: string; value: string }[])
          : [];
        const raw = customFields[field.slug];
        const values: string[] = fieldOptions.length > 0
          ? fieldOptions.map((o) => o.value)
          : typeof raw === "string"
            ? raw.split(",").map((s: string) => s.trim()).filter(Boolean)
            : Array.isArray(raw)
              ? raw.map(String)
              : [];

        const error = errors[field.slug];

        return (
          <div key={field.slug}>
            <div className="mb-1.5 block text-sm font-medium">
              {field.label || meta?.name || field.slug}
              {field.required ? <span className="ml-1 text-destructive">*</span> : null}
            </div>
            {field.inputType === "radio" ? (
              <div className="flex flex-wrap gap-2">
                {values.map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => select(field.slug, v)}
                    className={`flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm transition-colors ${
                      selected[field.slug] === v
                        ? "border-primary bg-primary/5 ring-1 ring-primary"
                        : "hover:bg-accent"
                    }`}
                  >
                    {v}
                  </button>
                ))}
              </div>
            ) : (
              <select
                value={selected[field.slug] ?? ""}
                onChange={(e) => select(field.slug, e.target.value)}
                className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm shadow-sm"
              >
                <option value="">Select {field.label || meta?.name || field.slug}...</option>
                {values.map((v) => (
                  <option key={v} value={v}>{v}</option>
                ))}
              </select>
            )}
            {error ? <p className="mt-1 text-xs text-destructive">{error}</p> : null}
          </div>
        );
      })}
      {config.showAddToCart !== false ? (
        <Button type="submit" className="w-full gap-2" size="lg" disabled={pending}>
          <ShoppingCart className="size-5" />
          {pending ? "Adding..." : "Add to Cart"}
        </Button>
      ) : null}
    </form>
  );
}
