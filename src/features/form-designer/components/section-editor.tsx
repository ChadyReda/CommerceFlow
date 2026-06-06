"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { X, Layout } from "lucide-react";
import { updateSection, deleteSection } from "../actions";
import type { FormSectionRow } from "../types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";


interface SectionEditorProps {
  section: FormSectionRow;
  tabId: string;
  formId: string;
}

export function SectionEditor({ section, tabId, formId }: SectionEditorProps) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [labelVal, setLabelVal] = useState(section.label ?? "");
  const [cols, setCols] = useState(String(section.columns));

  async function handleSave() {
    await updateSection(section.id, {
      label: labelVal || null,
      columns: parseInt(cols, 10) || 1,
    });
    setEditing(false);
    router.refresh();
  }

  return (
    <div className="flex items-center gap-1">
      {editing ? (
        <div className="flex items-center gap-2">
          <Input
            value={labelVal}
            onChange={(e) => setLabelVal(e.target.value)}
            className="h-7 w-28 text-xs"
            placeholder="Section label"
            autoFocus
          />
          <select
            value={cols}
            onChange={(e) => setCols(e.target.value)}
            className="flex h-7 w-20 rounded-md border border-input bg-transparent px-2 text-xs shadow-sm"
          >
            {[1, 2, 3, 4].map((n) => (
              <option key={n} value={String(n)}>
                {n} col{n > 1 ? "s" : ""}
              </option>
            ))}
          </select>
          <Button size="sm" onClick={handleSave} className="h-7 text-xs">
            Save
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setEditing(false)}
            className="h-7 text-xs"
          >
            Cancel
          </Button>
        </div>
      ) : (
        <Button
          size="sm"
          variant="ghost"
          onClick={() => setEditing(true)}
          className="h-7 text-xs"
        >
          <Layout className="size-3 mr-1" /> Edit
        </Button>
      )}

      <Button
        size="sm"
        variant="ghost"
        onClick={async () => {
          if (confirm("Delete this section?")) {
            await deleteSection(section.id);
            router.refresh();
          }
        }}
        className="h-7 text-xs text-destructive"
      >
        <X className="size-3" />
      </Button>
    </div>
  );
}
