"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { placeField } from "../actions";
import type { FieldMeta, FormSectionRow } from "../types";
import { FIELD_TYPE_META, type FieldType } from "@/features/metadata/registry/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface FieldPaletteProps {
  fields: FieldMeta[];
  sections: FormSectionRow[];
}

export function FieldPalette({ fields, sections }: FieldPaletteProps) {
  const router = useRouter();
  const [targetSection, setTargetSection] = useState(sections[0]?.id ?? "");

  async function handleAdd(fieldId: string) {
    if (!targetSection) return;
    const fd = new FormData();
    fd.set("fieldId", fieldId);
    const res = await placeField(targetSection, undefined, fd);
    if (res.ok) router.refresh();
    else alert(res.error);
  }

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium">Field Palette</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {sections.length > 1 ? (
          <select
            value={targetSection}
            onChange={(e) => setTargetSection(e.target.value)}
            className="flex h-8 w-full rounded-md border border-input bg-transparent px-2 text-xs"
          >
            {sections.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label ?? "Untitled"}
              </option>
            ))}
          </select>
        ) : null}

        {fields.length === 0 ? (
          <p className="text-xs text-muted-foreground">
            All fields are placed.
          </p>
        ) : (
          <div className="space-y-1 max-h-80 overflow-y-auto">
            {fields.map((f) => {
              const meta = FIELD_TYPE_META[f.fieldType];
              return (
                <div
                  key={f.id}
                  className="flex items-center justify-between rounded border px-2 py-1.5 text-xs hover:bg-accent"
                >
                  <div className="min-w-0">
                    <p className="font-medium truncate">{f.name}</p>
                    <p className="text-muted-foreground truncate">
                      {meta?.label ?? f.fieldType}
                    </p>
                  </div>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="size-6 shrink-0"
                    onClick={() => handleAdd(f.id)}
                  >
                    <Plus className="size-3" />
                  </Button>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
