"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { UserPlus, X } from "lucide-react";
import { addGroupMember, removeGroupMember } from "../actions";
import { Button } from "@/components/ui/button";

interface Person {
  id: string;
  name: string | null;
  email: string;
}

interface MemberManagerProps {
  groupId: string;
  members: Person[];
  candidates: Person[];
  canEdit: boolean;
}

export function MemberManager({
  groupId,
  members,
  candidates,
  canEdit,
}: MemberManagerProps) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [selected, setSelected] = useState("");

  function add() {
    if (!selected) return;
    start(async () => {
      await addGroupMember(groupId, selected);
      setSelected("");
      router.refresh();
    });
  }

  function remove(userId: string) {
    start(async () => {
      await removeGroupMember(groupId, userId);
      router.refresh();
    });
  }

  return (
    <div className="space-y-4">
      {canEdit ? (
        <div className="flex gap-2">
          <select
            value={selected}
            onChange={(e) => setSelected(e.target.value)}
            className="h-9 flex-1 rounded-md border border-input bg-transparent px-3 text-sm"
          >
            <option value="">Select a user to add…</option>
            {candidates.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name ? `${c.name} — ${c.email}` : c.email}
              </option>
            ))}
          </select>
          <Button onClick={add} disabled={!selected || pending}>
            <UserPlus className="size-4" /> Add
          </Button>
        </div>
      ) : null}

      <div className="divide-y rounded-lg border">
        {members.length === 0 ? (
          <p className="p-4 text-sm text-muted-foreground">No members yet.</p>
        ) : (
          members.map((m) => (
            <div key={m.id} className="flex items-center justify-between p-3">
              <div>
                <p className="font-medium">{m.name ?? m.email}</p>
                <p className="text-xs text-muted-foreground">{m.email}</p>
              </div>
              {canEdit ? (
                <Button
                  variant="ghost"
                  size="icon"
                  disabled={pending}
                  onClick={() => remove(m.id)}
                >
                  <X className="size-4" />
                </Button>
              ) : null}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
