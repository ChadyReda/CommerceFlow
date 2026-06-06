"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, X, Pencil } from "lucide-react";
import { createTypeField, deleteTypeField, updateTypeField, type ActionResult } from "../actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FIELD_TYPE_META, type FieldType } from "@/features/metadata/registry/types";

interface FieldRow {
  id: string;
  name: string;
  slug: string;
  fieldType: string;
  required: boolean;
  ordinal: number;
  options?: { label: string; value: string }[] | null;
  placeholder?: string | null;
}

const OPTION_TYPES = ["select", "multiSelect"];

export function FieldEditor({
  typeId,
  fields,
}: {
  typeId: string;
  fields: FieldRow[];
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const formRef = useRef<HTMLFormElement>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [selectedType, setSelectedType] = useState<string>("text");
  const [options, setOptions] = useState<{ label: string; value: string }[]>([]);
  const [optionLabel, setOptionLabel] = useState("");
  const [optionValue, setOptionValue] = useState("");

  const [state, action, pending] = useActionState<
    ActionResult | undefined,
    FormData
  >(createTypeField.bind(null, typeId), undefined);

  useEffect(() => {
    if (state?.ok) {
      setOpen(false);
      setOptions([]);
      setOptionLabel("");
      setOptionValue("");
      formRef.current?.reset();
      router.refresh();
    }
  }, [state, router]);

  async function handleDelete(fieldId: string) {
    if (!confirm("Delete this field?")) return;
    const res = await deleteTypeField(fieldId);
    if (res.ok) router.refresh();
    else alert(res.error);
  }

  function addOption() {
    if (!optionLabel || !optionValue) return;
    if (options.some((o) => o.value === optionValue)) return;
    setOptions([...options, { label: optionLabel, value: optionValue }]);
    setOptionLabel("");
    setOptionValue("");
  }

  function removeOption(value: string) {
    setOptions(options.filter((o) => o.value !== value));
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {fields.length} field{fields.length !== 1 ? "s" : ""} defined
        </p>
        <Button onClick={() => setOpen(true)} size="sm">
          <Plus className="size-3" /> Add field
        </Button>
      </div>

      {open ? (
        <Card>
          <CardContent className="pt-6">
            <form ref={formRef} action={action} className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="name">Field name</Label>
                <Input id="name" name="name" placeholder="Screen Size" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="fieldType">Type</Label>
                <select
                  id="fieldType"
                  name="fieldType"
                  defaultValue="text"
                  onChange={(e) => {
                    setSelectedType(e.target.value);
                    if (!OPTION_TYPES.includes(e.target.value)) {
                      setOptions([]);
                    }
                  }}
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
                  defaultValue={fields.length}
                />
              </div>
              <div className="flex items-end gap-2">
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" name="required" value="true" />
                  Required
                </label>
              </div>
              <div className="space-y-2">
                <Label htmlFor="placeholder">Placeholder</Label>
                <Input
                  id="placeholder"
                  name="placeholder"
                  placeholder="Optional"
                />
              </div>

              {OPTION_TYPES.includes(selectedType) ? (
                <div className="space-y-3 sm:col-span-2">
                  <Label>Options</Label>
                  <div className="flex gap-2">
                    <Input
                      placeholder="Label"
                      value={optionLabel}
                      onChange={(e) => setOptionLabel(e.target.value)}
                    />
                    <Input
                      placeholder="Value"
                      value={optionValue}
                      onChange={(e) => setOptionValue(e.target.value)}
                    />
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={addOption}
                      disabled={!optionLabel || !optionValue}
                    >
                      Add
                    </Button>
                  </div>
                  {options.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {options.map((o) => (
                        <Badge
                          key={o.value}
                          variant="secondary"
                          className="gap-1 pr-1"
                        >
                          {o.label} ({o.value})
                          <button
                            type="button"
                            onClick={() => removeOption(o.value)}
                            className="ml-1 rounded p-0.5 hover:bg-muted"
                          >
                            <X className="size-3" />
                          </button>
                        </Badge>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-muted-foreground">
                      No options defined yet.
                    </p>
                  )}
                  <input
                    type="hidden"
                    name="options"
                    value={options.length > 0 ? JSON.stringify(options) : ""}
                  />
                </div>
              ) : null}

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
      ) : null}

      {fields.length > 0 ? (
        <div className="divide-y rounded-lg border">
          {fields.map((f) => {
            const meta = FIELD_TYPE_META[f.fieldType as FieldType];

            if (editingId === f.id) {
              return (
                <FieldEditForm
                  key={f.id}
                  field={f}
                  onDone={() => setEditingId(null)}
                />
              );
            }

            return (
              <div
                key={f.id}
                className="flex items-center justify-between gap-4 p-3"
              >
                <div className="flex items-center gap-3">
                  <span className="text-xs text-muted-foreground">
                    {f.ordinal}
                  </span>
                  <div>
                    <p className="text-sm font-medium">{f.name}</p>
                    <p className="font-mono text-xs text-muted-foreground">
                      {f.slug}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="font-mono text-xs">
                    {meta?.label ?? f.fieldType}
                  </Badge>
                  {f.required ? (
                    <Badge variant="secondary" className="text-xs">
                      req
                    </Badge>
                  ) : null}
                  {f.placeholder ? (
                    <Badge variant="secondary" className="text-xs">
                      {f.placeholder}
                    </Badge>
                  ) : null}
                  {OPTION_TYPES.includes(f.fieldType) && Array.isArray(f.options) && f.options.length > 0 ? (
                    <div className="flex flex-wrap gap-1">
                      {(f.options as { label: string; value: string }[]).slice(0, 4).map((o) => (
                        <Badge key={o.value} variant="outline" className="text-xs font-normal">
                          {o.label}
                        </Badge>
                      ))}
                      {(f.options as { label: string; value: string }[]).length > 4 ? (
                        <Badge variant="outline" className="text-xs">
                          +{(f.options as { label: string; value: string }[]).length - 4}
                        </Badge>
                      ) : null}
                    </div>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => setEditingId(f.id)}
                    className="rounded p-1 text-muted-foreground hover:bg-accent"
                  >
                    <Pencil className="size-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(f.id)}
                    className="rounded p-1 text-muted-foreground hover:bg-accent"
                  >
                    <X className="size-3" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">
          No custom fields yet. Add fields to define what data this product type
          collects.
        </p>
      )}
    </div>
  );
}

function FieldEditForm({
  field,
  onDone,
}: {
  field: FieldRow;
  onDone: () => void;
}) {
  const router = useRouter();
  const [selectedType, setSelectedType] = useState(field.fieldType);
  const [options, setOptions] = useState<{ label: string; value: string }[]>(
    (field.options as { label: string; value: string }[]) ?? [],
  );
  const [optionLabel, setOptionLabel] = useState("");
  const [optionValue, setOptionValue] = useState("");

  const [state, action, pending] = useActionState<
    ActionResult | undefined,
    FormData
  >(updateTypeField.bind(null, field.id), undefined);

  useEffect(() => {
    if (state?.ok) onDone();
  }, [state, onDone]);

  function addOption() {
    if (!optionLabel || !optionValue) return;
    if (options.some((o) => o.value === optionValue)) return;
    setOptions([...options, { label: optionLabel, value: optionValue }]);
    setOptionLabel("");
    setOptionValue("");
  }

  function removeOption(value: string) {
    setOptions(options.filter((o) => o.value !== value));
  }

  const OPTION_TYPES = ["select", "multiSelect"];

  return (
    <Card className="m-2">
      <CardContent className="pt-4">
        <form action={action} className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="edit-name">Field name</Label>
            <Input
              id="edit-name"
              name="name"
              defaultValue={field.name}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="edit-fieldType">Type</Label>
            <select
              id="edit-fieldType"
              name="fieldType"
              defaultValue={field.fieldType}
              onChange={(e) => {
                setSelectedType(e.target.value);
                if (!OPTION_TYPES.includes(e.target.value)) {
                  setOptions([]);
                }
              }}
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
            <Label htmlFor="edit-ordinal">Order</Label>
            <Input
              id="edit-ordinal"
              name="ordinal"
              type="number"
              min="0"
              defaultValue={field.ordinal}
            />
          </div>
          <div className="flex items-end gap-2">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                name="required"
                value="true"
                defaultChecked={field.required}
              />
              Required
            </label>
          </div>
          <div className="space-y-2">
            <Label htmlFor="edit-placeholder">Placeholder</Label>
            <Input
              id="edit-placeholder"
              name="placeholder"
              defaultValue={field.placeholder ?? ""}
              placeholder="Optional"
            />
          </div>

          {OPTION_TYPES.includes(selectedType) ? (
            <div className="space-y-3 sm:col-span-2">
              <Label>Options</Label>
              <div className="flex gap-2">
                <Input
                  placeholder="Label"
                  value={optionLabel}
                  onChange={(e) => setOptionLabel(e.target.value)}
                />
                <Input
                  placeholder="Value"
                  value={optionValue}
                  onChange={(e) => setOptionValue(e.target.value)}
                />
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={addOption}
                  disabled={!optionLabel || !optionValue}
                >
                  Add
                </Button>
              </div>
              {options.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {options.map((o) => (
                    <Badge
                      key={o.value}
                      variant="secondary"
                      className="gap-1 pr-1"
                    >
                      {o.label} ({o.value})
                      <button
                        type="button"
                        onClick={() => removeOption(o.value)}
                        className="ml-1 rounded p-0.5 hover:bg-muted"
                      >
                        <X className="size-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">
                  No options defined yet.
                </p>
              )}
              <input
                type="hidden"
                name="options"
                value={options.length > 0 ? JSON.stringify(options) : ""}
              />
            </div>
          ) : null}

          {state?.error ? (
            <p className="text-sm text-destructive sm:col-span-2">
              {state.error}
            </p>
          ) : null}
          <div className="flex gap-2 sm:col-span-2">
            <Button type="submit" disabled={pending} size="sm">
              {pending ? "Saving\u2026" : "Save"}
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onDone}
            >
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
