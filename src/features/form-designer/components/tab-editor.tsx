"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, X, Pencil } from "lucide-react";
import { createTab, renameTab, deleteTab } from "../actions";
import type { FormTabRow } from "../types";
import type { ActionResult } from "../actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";

interface TabEditorProps {
  formId: string;
  tabs: FormTabRow[];
}

export function TabEditor({ formId, tabs }: TabEditorProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [state, action, pending] = useActionState<
    ActionResult | undefined,
    FormData
  >(createTab.bind(null, formId), undefined);

  useEffect(() => {
    if (state?.ok) {
      setOpen(false);
      router.refresh();
    }
  }, [state, router]);

  return (
    <div className="flex items-center gap-1">
      <Button onClick={() => setOpen(true)} size="sm" variant="outline">
        <Plus className="size-3" /> Add tab
      </Button>

      {open ? (
        <Card className="absolute top-full right-0 mt-1 z-50 w-72">
          <CardContent className="pt-4">
            <form action={action} className="space-y-3">
              <div className="space-y-1">
                <Label htmlFor="label">Tab label</Label>
                <Input id="label" name="label" placeholder="General" required />
              </div>
              <Input
                type="hidden"
                name="ordinal"
                value={tabs.length}
              />
              {state?.error ? (
                <p className="text-xs text-destructive">{state.error}</p>
              ) : null}
              <div className="flex gap-2">
                <Button type="submit" disabled={pending} size="sm">
                  {pending ? "Adding\u2026" : "Add"}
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

      {tabs.map((tab) => (
        <div key={tab.id} className="flex items-center gap-1">
          {editingId === tab.id ? (
            <form
              className="flex items-center gap-1"
              action={async (fd: FormData) => {
                await renameTab(tab.id, fd.get("label") as string);
                setEditingId(null);
                router.refresh();
              }}
            >
              <Input
                name="label"
                defaultValue={tab.label}
                className="h-7 w-28 text-xs"
                autoFocus
                onBlur={() => setEditingId(null)}
              />
            </form>
          ) : (
            <>
              <span className="text-xs text-muted-foreground">
                {tab.label}
              </span>
              <button
                type="button"
                onClick={() => setEditingId(tab.id)}
                className="rounded p-0.5 text-muted-foreground hover:bg-accent"
              >
                <Pencil className="size-3" />
              </button>
              <button
                type="button"
                onClick={async () => {
                  if (confirm("Delete this tab?")) {
                    await deleteTab(tab.id);
                    router.refresh();
                  }
                }}
                className="rounded p-0.5 text-muted-foreground hover:bg-accent"
              >
                <X className="size-3" />
              </button>
            </>
          )}
        </div>
      ))}
    </div>
  );
}
