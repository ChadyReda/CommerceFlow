"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Pencil } from "lucide-react";
import { updateCategory } from "../actions";

export function EditCategoryButton({
  id,
  name,
  description,
  isActive,
}: {
  id: string;
  name: string;
  description: string | null;
  isActive: boolean;
}) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [pending, start] = useTransition();

  if (!editing) {
    return (
      <button
        type="button"
        onClick={() => setEditing(true)}
        className="rounded p-1 text-muted-foreground hover:bg-accent opacity-0 group-hover:opacity-100 transition-opacity"
      >
        <Pencil className="size-3" />
      </button>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        start(async () => {
          const res = await updateCategory(id, {
            name: form.get("name") as string,
            description: (form.get("description") as string) || null,
            isActive: form.get("isActive") === "true",
          });
          if (res.ok) {
            setEditing(false);
            router.refresh();
          } else {
            alert(res.error);
          }
        });
      }}
      className="flex items-center gap-2"
    >
      <input
        name="name"
        defaultValue={name}
        className="h-7 w-28 rounded border border-input bg-transparent px-2 text-sm"
        required
      />
      <label className="flex items-center gap-1 text-xs whitespace-nowrap">
        <input type="checkbox" name="isActive" value="true" defaultChecked={isActive} className="size-3" />
        Active
      </label>
      <button type="submit" disabled={pending} className="text-xs text-primary hover:underline">
        {pending ? "..." : "Save"}
      </button>
      <button type="button" onClick={() => setEditing(false)} className="text-xs text-muted-foreground hover:underline">
        Cancel
      </button>
    </form>
  );
}
