"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { createProduct, type ActionResult } from "../actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { FIELD_TYPE_META, type FieldType } from "@/features/metadata/registry/types";

interface TypeField {
  id: string;
  name: string;
  slug: string;
  fieldType: string;
  required: boolean;
  options: unknown;
  placeholder: string | null;
}

interface ProductTypeOption {
  id: string;
  name: string;
  fields: TypeField[];
}

interface LayoutOption {
  id: string;
  name: string;
}

export function CreateProductForm({
  productTypes,
  categories,
  collections,
  layouts,
}: {
  productTypes: ProductTypeOption[];
  categories?: { id: string; name: string; slug: string; parentId: string | null; path: string }[];
  collections?: { id: string; name: string }[];
  layouts?: LayoutOption[];
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [selectedTypeId, setSelectedTypeId] = useState("");
  const [state, action, pending] = useActionState<
    ActionResult | undefined,
    FormData
  >(createProduct, undefined);

  useEffect(() => {
    if (state?.ok) {
      setOpen(false);
      router.refresh();
    }
  }, [state, router]);

  const selectedType = productTypes.find((t) => t.id === selectedTypeId);

  if (!open) {
    return (
      <Button onClick={() => setOpen(true)}>
        <Plus className="size-4" /> New product
      </Button>
    );
  }

  return (
    <Card>
      <CardContent className="pt-6">
        <form action={action} className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input id="name" name="name" placeholder="Product name" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="price">Price</Label>
            <Input
              id="price"
              name="price"
              type="number"
              step="0.01"
              min="0"
              placeholder="0.00"
              required
            />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="description">Description</Label>
            <Input id="description" name="description" placeholder="Optional" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="compareAtPrice">Compare-at price</Label>
            <Input
              id="compareAtPrice"
              name="compareAtPrice"
              type="number"
              step="0.01"
              min="0"
              placeholder="Optional"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="typeId">Product type</Label>
            <select
              id="typeId"
              name="typeId"
              value={selectedTypeId}
              onChange={(e) => setSelectedTypeId(e.target.value)}
              className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            >
              <option value="">No type</option>
              {productTypes.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>

          {selectedType?.fields.map((f) => (
            <div key={f.id} className="space-y-2">
              <Label htmlFor={`cf_${f.slug}`}>
                {f.name}
                {f.required ? " *" : ""}
              </Label>
              {f.fieldType === "boolean" ? (
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    name={`cf_${f.slug}`}
                    value="true"
                  />
                  {f.placeholder ?? f.name}
                </label>
              ) : f.fieldType === "select" ? (
                <select
                  id={`cf_${f.slug}`}
                  name={`cf_${f.slug}`}
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                >
                  <option value="">Select...</option>
                  {(Array.isArray(f.options) ? f.options : []).map(
                    (o: { label: string; value: string }) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ),
                  )}
                </select>
              ) : f.fieldType === "multiSelect" ? (
                <div className="space-y-1">
                  {(Array.isArray(f.options) ? f.options : []).map(
                    (o: { label: string; value: string }) => (
                      <label
                        key={o.value}
                        className="flex items-center gap-2 text-sm cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          name={`cf_${f.slug}`}
                          value={o.value}
                          className="size-4 rounded border-gray-300"
                        />
                        {o.label}
                      </label>
                    ),
                  )}
                </div>
              ) : f.fieldType === "number" || f.fieldType === "currency" ? (
                <Input
                  id={`cf_${f.slug}`}
                  name={`cf_${f.slug}`}
                  type="number"
                  step="any"
                  placeholder={f.placeholder ?? undefined}
                />
              ) : (
                <Input
                  id={`cf_${f.slug}`}
                  name={`cf_${f.slug}`}
                  type={f.fieldType === "date" ? "date" : "text"}
                  placeholder={f.placeholder ?? undefined}
                />
              )}
            </div>
          ))}

          <div className="space-y-2">
            <Label htmlFor="categoryId">Category</Label>
            <select
              id="categoryId"
              name="categoryId"
              className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm"
            >
              <option value="">No category</option>
              {(categories ?? []).map((c) => (
                <option key={c.id} value={c.id}>
                  {c.path}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <Label>Collections</Label>
            <div className="space-y-1 max-h-40 overflow-y-auto rounded-md border p-2">
              {(collections ?? []).length === 0 ? (
                <p className="text-xs text-muted-foreground">No collections</p>
              ) : (
                (collections ?? []).map((c) => (
                  <label
                    key={c.id}
                    className="flex items-center gap-2 text-sm cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      name="collectionIds"
                      value={c.id}
                      className="size-4 rounded border-gray-300"
                    />
                    {c.name}
                  </label>
                ))
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="layoutId">Product layout</Label>
            <select
              id="layoutId"
              name="layoutId"
              className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm"
            >
              <option value="">Default layout</option>
              {(layouts ?? []).map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name}
                </option>
              ))}
            </select>
          </div>

          {state?.error ? (
            <p className="text-sm text-destructive sm:col-span-2">
              {state.error}
            </p>
          ) : null}
          <div className="flex gap-2 sm:col-span-2">
            <Button type="submit" disabled={pending}>
              {pending ? "Creating\u2026" : "Create product"}
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
