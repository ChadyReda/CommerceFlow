"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { deleteCategory } from "../actions";

export function DeleteCategoryButton({ id }: { id: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();

  return (
    <button
      type="button"
      disabled={pending}
      onClick={() =>
        start(async () => {
          if (!confirm("Delete this category? Products will be uncategorized.")) return;
          const res = await deleteCategory(id);
          if (res.ok) router.refresh();
          else alert(res.error);
        })
      }
      className="rounded p-1 text-muted-foreground hover:bg-accent opacity-0 group-hover:opacity-100 transition-opacity"
    >
      <Trash2 className="size-3 text-destructive" />
    </button>
  );
}
