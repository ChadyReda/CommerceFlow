"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { deleteProduct } from "../actions";
import { Button } from "@/components/ui/button";

export function DeleteProductButton({ id }: { id: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();

  return (
    <Button
      variant="ghost"
      size="icon"
      disabled={pending}
      onClick={() =>
        start(async () => {
          if (!confirm("Delete this product? This will not remove the related permissions or role.")) return;
          const res = await deleteProduct(id);
          if (res.ok) router.refresh();
          else alert(res.error);
        })
      }
    >
      <Trash2 className="size-4 text-destructive" />
    </Button>
  );
}
