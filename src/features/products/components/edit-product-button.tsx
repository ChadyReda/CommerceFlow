"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil } from "lucide-react";
import { updateProduct, type ActionResult } from "../actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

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

export function EditProductButton({
  product,
  productTypes,
  categories,
  collections,
  layouts,
}: {
  product: {
    id: string;
    name: string;
    price: string;
    description: string | null;
    compareAtPrice: string | null;
    status: string;
    typeId: string | null;
    categoryId: string | null;
    layoutId: string | null;
    customFields: Record<string, unknown>;
    collectionIds: string[];
  };
  productTypes: ProductTypeOption[];
  categories?: { id: string; name: string; slug: string; parentId: string | null; path: string }[];
  collections?: { id: string; name: string }[];
  layouts?: LayoutOption[];
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [selectedTypeId, setSelectedTypeId] = useState(product.typeId ?? "");
  const [state, action, pending] = useActionState<
    ActionResult | undefined,
    FormData
  >(updateProduct.bind(null, product.id), undefined);

  useEffect(() => {
    if (state?.ok) {
      setOpen(false);
      router.refresh();
    }
  }, [state, router]);

  const selectedType = productTypes.find((t) => t.id === selectedTypeId);

  const cf = product.customFields as Record<string, unknown>;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon">
          <Pencil className="size-4" />
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit {product.name}</DialogTitle>
        </DialogHeader>
        <form action={action} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input id="name" name="name" defaultValue={product.name} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="price">Price</Label>
              <Input
                id="price"
                name="price"
                type="number"
                step="0.01"
                min="0"
                defaultValue={product.price}
                required
              />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="description">Description</Label>
              <Input
                id="description"
                name="description"
                defaultValue={product.description ?? ""}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="compareAtPrice">Compare-at price</Label>
              <Input
                id="compareAtPrice"
                name="compareAtPrice"
                type="number"
                step="0.01"
                min="0"
                defaultValue={product.compareAtPrice ?? ""}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <select
                id="status"
                name="status"
                defaultValue={product.status}
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm"
              >
                <option value="draft">Draft</option>
                <option value="active">Active</option>
                <option value="archived">Archived</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="typeId">Product type</Label>
              <select
                id="typeId"
                name="typeId"
                value={selectedTypeId}
                onChange={(e) => setSelectedTypeId(e.target.value)}
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm"
              >
                <option value="">No type</option>
                {productTypes.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>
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
                    defaultChecked={cf[f.slug] === true}
                  />
                  {f.placeholder ?? f.name}
                </label>
              ) : f.fieldType === "select" ? (
                <select
                  id={`cf_${f.slug}`}
                  name={`cf_${f.slug}`}
                  defaultValue={cf[f.slug] as string ?? ""}
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm"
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
                          defaultChecked={Array.isArray(cf[f.slug]) && (cf[f.slug] as string[]).includes(o.value)}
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
                  defaultValue={cf[f.slug] as string ?? ""}
                />
              ) : (
                <Input
                  id={`cf_${f.slug}`}
                  name={`cf_${f.slug}`}
                  type={f.fieldType === "date" ? "date" : "text"}
                  defaultValue={cf[f.slug] as string ?? ""}
                />
              )}
            </div>
          ))}

          <div className="space-y-2">
            <Label htmlFor="categoryId">Category</Label>
            <select
              id="categoryId"
              name="categoryId"
              defaultValue={product.categoryId ?? ""}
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
                      defaultChecked={product.collectionIds.includes(c.id)}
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
              defaultValue={product.layoutId ?? ""}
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
            <p className="text-sm text-destructive">{state.error}</p>
          ) : null}
          <div className="flex gap-2">
            <Button type="submit" disabled={pending}>
              {pending ? "Saving\u2026" : "Save"}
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
      </DialogContent>
    </Dialog>
  );
}
