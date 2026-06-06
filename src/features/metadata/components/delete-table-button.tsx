"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { deleteTable } from "../registry/table-registry";
import { Button } from "@/components/ui/button";

export function DeleteTableButton({ id }: { id: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();

  return (
    <Button
      variant="ghost"
      size="icon"
      disabled={pending}
      onClick={() =>
        start(async () => {
          if (!confirm("Delete this table and all its data?")) return;
          const res = await deleteTable(id);
          if (res.ok) router.push("/metadata");
          else alert(res.error);
        })
      }
    >
      <Trash2 className="size-4 text-destructive" />
    </Button>
  );
}
