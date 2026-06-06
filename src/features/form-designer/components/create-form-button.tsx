"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { createForm, type ActionResult } from "../actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";

interface TableOption {
  id: string;
  name: string;
}

export function CreateFormButton({
  tables = [],
}: {
  tables?: TableOption[];
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState<
    ActionResult | undefined,
    FormData
  >(createForm, undefined);

  useEffect(() => {
    if (state?.ok && state.id) {
      setOpen(false);
      router.push(`/form-designer/${state.id}`);
    }
  }, [state, router]);

  if (!open) {
    return (
      <Button onClick={() => setOpen(true)}>
        <Plus className="size-4" /> New form
      </Button>
    );
  }

  return (
    <Card>
      <CardContent className="pt-6">
        <form action={action} className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="name">Form name</Label>
            <Input id="name" name="name" placeholder="Product Form" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="tableId">Table</Label>
            <select
              id="tableId"
              name="tableId"
              required
              className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm"
            >
              <option value="">Select table\u2026</option>
              {tables.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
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
              {pending ? "Creating\u2026" : "Create form"}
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
