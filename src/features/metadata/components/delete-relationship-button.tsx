"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import { deleteRelationship } from "../registry/relationship-registry";
import { Button } from "@/components/ui/button";

export function DeleteRelationshipButton({ id }: { id: string }) {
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
          if (!confirm("Delete this relationship?")) return;
          const res = await deleteRelationship(id);
          if (res.ok) router.refresh();
          else alert(res.error);
        })
      }
    >
      <X className="size-3" />
    </Button>
  );
}
