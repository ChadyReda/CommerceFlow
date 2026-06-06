"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Pencil } from "lucide-react";
import { updateCollection } from "../actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function EditCollectionButton({ id, name, description, isActive }: { id: string; name: string; description: string | null; isActive: boolean }) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [pending, start] = useTransition();

  if (!editing) {
    return (
      <Button variant="ghost" size="icon" onClick={() => setEditing(true)}>
        <Pencil className="size-4" />
      </Button>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        start(async () => {
          const res = await updateCollection(id, {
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
      <div className="space-y-1">
        <Input name="name" defaultValue={name} className="h-8 w-40" required />
        <Input name="description" defaultValue={description ?? ""} placeholder="Description" className="h-8 w-40" />
      </div>
      <label className="flex items-center gap-1 text-xs">
        <input type="checkbox" name="isActive" value="true" defaultChecked={isActive} className="size-3" />
        Active
      </label>
      <Button type="submit" size="sm" disabled={pending}>
        {pending ? "..." : "Save"}
      </Button>
      <Button type="button" size="sm" variant="ghost" onClick={() => setEditing(false)}>
        Cancel
      </Button>
    </form>
  );
}
