"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import { deleteField } from "../registry/field-registry";
import { Button } from "@/components/ui/button";

export function DeleteFieldButton({ id }: { id: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();

  return (
    <Button
      variant="ghost"
      size="icon"
      className="size-6"
      disabled={pending}
      onClick={() =>
        start(async () => {
          if (!confirm("Delete this field?")) return;
          const res = await deleteField(id);
          if (res.ok) router.refresh();
          else alert(res.error);
        })
      }
    >
      <X className="size-3" />
    </Button>
  );
}
