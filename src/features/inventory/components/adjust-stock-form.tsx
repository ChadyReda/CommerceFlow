"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { PackageOpen } from "lucide-react";
import { adjustStock, type ActionResult } from "../actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface ProductOption {
  id: string;
  name: string;
}

export function AdjustStockForm({
  products,
  initialProductId,
}: {
  products: ProductOption[];
  initialProductId?: string;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState<
    ActionResult | undefined,
    FormData
  >(adjustStock, undefined);

  useEffect(() => {
    if (state?.ok) {
      setOpen(false);
      router.refresh();
    }
  }, [state, router]);

  return (
    <div>
      <Button onClick={() => setOpen(true)} size="sm">
        <PackageOpen className="size-4 mr-1" /> Adjust stock
      </Button>

      {open ? (
        <Card className="mt-3">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">
              Stock Adjustment
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form action={action} className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <Label className="text-xs">Product</Label>
                <select
                  name="productId"
                  defaultValue={initialProductId ?? ""}
                  required
                  className="flex h-8 w-full rounded-md border border-input bg-transparent px-2 text-xs"
                >
                  <option value="">Select\u2026</option>
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Type</Label>
                <select
                  name="type"
                  defaultValue="adjustment"
                  className="flex h-8 w-full rounded-md border border-input bg-transparent px-2 text-xs"
                >
                  <option value="adjustment">Adjustment</option>
                  <option value="restock">Restock</option>
                  <option value="sale">Sale</option>
                  <option value="return">Return</option>
                  <option value="transfer">Transfer</option>
                </select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Quantity</Label>
                <Input
                  name="quantity"
                  type="number"
                  required
                  className="h-8 text-xs"
                  placeholder="e.g. 10 or -5"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Note</Label>
                <Input
                  name="note"
                  className="h-8 text-xs"
                  placeholder="Optional note"
                />
              </div>
              {state?.error ? (
                <p className="text-xs text-destructive sm:col-span-2">
                  {state.error}
                </p>
              ) : null}
              <div className="flex gap-2 sm:col-span-2">
                <Button type="submit" size="sm" disabled={pending}>
                  {pending ? "Saving\u2026" : "Save"}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setOpen(false)}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
