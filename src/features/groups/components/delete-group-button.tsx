"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { deleteGroup } from "../actions";
import { Button } from "@/components/ui/button";

export function DeleteGroupButton({ id }: { id: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <Button
      variant="ghost"
      size="icon"
      disabled={pending}
      onClick={() =>
        start(async () => {
          if (!confirm("Delete this group?")) return;
          const res = await deleteGroup(id);
          if (res.ok) router.refresh();
          else alert(res.error);
        })
      }
    >
      <Trash2 className="size-4 text-destructive" />
    </Button>
  );
}
