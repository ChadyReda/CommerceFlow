"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { deleteCollection } from "../actions";
import { Button } from "@/components/ui/button";

export function DeleteCollectionButton({ id }: { id: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();

  return (
    <Button
      variant="ghost"
      size="icon"
      disabled={pending}
      onClick={() =>
        start(async () => {
          if (!confirm("Delete this collection?")) return;
          const res = await deleteCollection(id);
          if (res.ok) router.refresh();
          else alert(res.error);
        })
      }
    >
      <Trash2 className="size-4 text-destructive" />
    </Button>
  );
}
