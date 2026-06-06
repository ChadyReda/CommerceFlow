"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import { updateFieldPlacement, removeField } from "../actions";
import type { FormDefinition } from "../types";
import type { ConditionGroup } from "@/features/condition-builder/types";
import { ConditionBuilder } from "@/features/condition-builder/components/condition-builder";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

interface PlacementPropertyPanelProps {
  formDef: FormDefinition;
  placementId: string;
  onClose: () => void;
}

export function PlacementPropertyPanel({
  formDef,
  placementId,
  onClose,
}: PlacementPropertyPanelProps) {
  const router = useRouter();

  const placement = formDef.tabs
    .flatMap((t) => t.sections)
    .flatMap((s) => s.fields)
    .find((f) => f.id === placementId);

  const [label, setLabel] = useState(placement?.label ?? "");
  const [placeholder, setPlaceholder] = useState(
    placement?.placeholder ?? placement?.field.placeholder ?? "",
  );
  const [helpText, setHelpText] = useState(
    placement?.helpText ?? placement?.field.helpText ?? "",
  );
  const [required, setRequired] = useState(
    placement?.required ?? placement?.field.required ?? false,
  );
  const [readOnly, setReadOnly] = useState(placement?.readOnly ?? false);
  const [hidden, setHidden] = useState(placement?.hidden ?? false);
  const [conditions, setConditions] = useState<ConditionGroup[]>(
    placement?.conditions ?? [],
  );

  useEffect(() => {
    if (placement) {
      setLabel(placement.label ?? "");
      setPlaceholder(
        placement.placeholder ?? placement.field.placeholder ?? "",
      );
      setHelpText(placement.helpText ?? placement.field.helpText ?? "");
      setRequired(placement.required ?? placement.field.required ?? false);
      setReadOnly(placement.readOnly ?? false);
      setHidden(placement.hidden ?? false);
      setConditions(placement.conditions ?? []);
    }
  }, [placement]);

  if (!placement) {
    return (
      <Card>
        <CardContent className="pt-4 text-xs text-muted-foreground">
          Select a placed field to edit its properties.
        </CardContent>
      </Card>
    );
  }

  const p = placement;
  const allFields = formDef.tabs
    .flatMap((t) => t.sections)
    .flatMap((s) => s.fields)
    .filter((f) => f.id !== placementId)
    .map((f) => f.field);

  async function handleSave() {
    await updateFieldPlacement(placementId, {
      label: label || null,
      placeholder: placeholder || null,
      helpText: helpText || null,
      required: required !== p.field.required ? required : null,
      readOnly: readOnly || null,
      hidden: hidden || null,
      conditions: conditions.length > 0 ? conditions : null,
    });
    router.refresh();
  }

  async function handleRemove() {
    if (confirm("Remove this field from the form?")) {
      const res = await removeField(placementId);
      if (res.ok) {
        onClose();
        router.refresh();
      }
    }
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">
          {p.field.name}
        </CardTitle>
        <button
          type="button"
          onClick={onClose}
          className="rounded p-0.5 text-muted-foreground hover:bg-accent"
        >
          <X className="size-3" />
        </button>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="space-y-1">
          <Label className="text-xs">Field slug</Label>
          <p className="font-mono text-xs text-muted-foreground">
            {p.field.slug}
          </p>
        </div>
        <div className="space-y-1">
          <Label className="text-xs">Type</Label>
          <p className="text-xs text-muted-foreground">
            {p.field.fieldType}
          </p>
        </div>

        <div className="space-y-1">
          <Label htmlFor="prop_label" className="text-xs">Label override</Label>
          <Input
            id="prop_label"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            className="h-7 text-xs"
            placeholder={p.field.name}
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor="prop_placeholder" className="text-xs">Placeholder</Label>
          <Input
            id="prop_placeholder"
            value={placeholder}
            onChange={(e) => setPlaceholder(e.target.value)}
            className="h-7 text-xs"
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor="prop_help" className="text-xs">Help text</Label>
          <Input
            id="prop_help"
            value={helpText}
            onChange={(e) => setHelpText(e.target.value)}
            className="h-7 text-xs"
          />
        </div>

        <div className="space-y-2">
          <label className="flex items-center gap-2 text-xs cursor-pointer">
            <input
              type="checkbox"
              checked={required}
              onChange={(e) => setRequired(e.target.checked)}
            />
            Required
          </label>
          <label className="flex items-center gap-2 text-xs cursor-pointer">
            <input
              type="checkbox"
              checked={readOnly}
              onChange={(e) => setReadOnly(e.target.checked)}
            />
            Read-only
          </label>
          <label className="flex items-center gap-2 text-xs cursor-pointer">
            <input
              type="checkbox"
              checked={hidden}
              onChange={(e) => setHidden(e.target.checked)}
            />
            Hidden
          </label>
        </div>

        <Separator />

        <ConditionBuilder
          conditions={conditions}
          availableFields={allFields}
          onChange={setConditions}
        />

        <div className="flex gap-2 pt-1">
          <Button size="sm" className="text-xs h-7" onClick={handleSave}>
            Apply
          </Button>
          <Button
            size="sm"
            variant="destructive"
            className="text-xs h-7"
            onClick={handleRemove}
          >
            Remove
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
