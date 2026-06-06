"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { setUserStatus, deleteUser } from "../actions";
import { Button } from "@/components/ui/button";

interface Props {
  userId: string;
  status: "active" | "invited" | "suspended";
  canUpdate: boolean;
  canDelete: boolean;
}

export function UserStatusActions({
  userId,
  status,
  canUpdate,
  canDelete,
}: Props) {
  const router = useRouter();
  const [pending, start] = useTransition();

  return (
    <div className="flex gap-2">
      {canUpdate ? (
        <Button
          variant="outline"
          size="sm"
          disabled={pending}
          onClick={() =>
            start(async () => {
              const next = status === "suspended" ? "active" : "suspended";
              const res = await setUserStatus(userId, next);
              if (res.ok) router.refresh();
              else alert(res.error);
            })
          }
        >
          {status === "suspended" ? "Reactivate" : "Suspend"}
        </Button>
      ) : null}
      {canDelete ? (
        <Button
          variant="destructive"
          size="sm"
          disabled={pending}
          onClick={() =>
            start(async () => {
              if (!confirm("Delete this user permanently?")) return;
              const res = await deleteUser(userId);
              if (res.ok) router.push("/users");
              else alert(res.error);
            })
          }
        >
          Delete
        </Button>
      ) : null}
    </div>
  );
}
