"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { createField, type ActionResult } from "../registry/field-registry";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { FIELD_TYPE_META, type FieldType } from "../registry/types";

export function CreateFieldForm({ tableId }: { tableId: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [fieldType, setFieldType] = useState<FieldType>("text");
  const [state, action, pending] = useActionState<
    ActionResult | undefined,
    FormData
  >(createField.bind(null, tableId), undefined);

  useEffect(() => {
    if (state?.ok) {
      setOpen(false);
      router.refresh();
    }
  }, [state, router]);

  if (!open) {
    return (
      <Button onClick={() => setOpen(true)} size="sm">
        <Plus className="size-3" /> Add field
      </Button>
    );
  }

  const meta = FIELD_TYPE_META[fieldType];

  return (
    <Card>
      <CardContent className="pt-6">
        <form action={action} className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="name">Field name</Label>
            <Input id="name" name="name" placeholder="Field name" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="fieldType">Type</Label>
            <select
              id="fieldType"
              name="fieldType"
              defaultValue="text"
              onChange={(e) => setFieldType(e.target.value as FieldType)}
              className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            >
              {(Object.keys(FIELD_TYPE_META) as FieldType[]).map((t) => (
                <option key={t} value={t}>
                  {FIELD_TYPE_META[t].label}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="ordinal">Order</Label>
            <Input
              id="ordinal"
              name="ordinal"
              type="number"
              min="0"
              defaultValue="0"
            />
          </div>
          <div className="flex items-end gap-2">
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="required" value="true" />
              Required
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="unique" value="true" />
              Unique
            </label>
          </div>
          <div className="space-y-2">
            <Label htmlFor="placeholder">Placeholder</Label>
            <Input id="placeholder" name="placeholder" placeholder="Optional" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="helpText">Help text</Label>
            <Input id="helpText" name="helpText" placeholder="Optional" />
          </div>
          {meta.hasOptions ? (
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="options">
                Options (JSON array of {"{"}"label","value"{"}"})
              </Label>
              <Input
                id="options"
                name="options"
                placeholder='[{"label":"Option 1","value":"opt1"}]'
              />
            </div>
          ) : null}
          {meta.hasConfig ? (
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="config">Config (JSON)</Label>
              <Input
                id="config"
                name="config"
                placeholder='{"maxLength":100}'
              />
            </div>
          ) : null}
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="defaultValue">Default value</Label>
            <Input id="defaultValue" name="defaultValue" placeholder="Optional" />
          </div>
          {state?.error ? (
            <p className="text-sm text-destructive sm:col-span-2">
              {state.error}
            </p>
          ) : null}
          <div className="flex gap-2 sm:col-span-2">
            <Button type="submit" disabled={pending} size="sm">
              {pending ? "Adding\u2026" : "Add field"}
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
  );
}
