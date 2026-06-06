"use client";

import { useState, useTransition } from "react";
import { Checkbox } from "@/components/ui/checkbox";

export interface ToggleGroup {
  id: string;
  name: string;
  slug: string;
  description: string | null;
}

interface GroupToggleListProps {
  groups: ToggleGroup[];
  enabledIds: string[];
  setter: (
    groupId: string,
    enabled: boolean,
  ) => Promise<{ ok: boolean; error?: string }>;
  disabled?: boolean;
}

/** Checkbox list for adding a user to / removing them from groups. */
export function GroupToggleList({
  groups,
  enabledIds,
  setter,
  disabled,
}: GroupToggleListProps) {
  const [enabled, setEnabled] = useState<Set<string>>(
    () => new Set(enabledIds),
  );
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function toggle(groupId: string, next: boolean) {
    setError(null);
    setEnabled((s) => {
      const copy = new Set(s);
      if (next) copy.add(groupId);
      else copy.delete(groupId);
      return copy;
    });
    start(async () => {
      const res = await setter(groupId, next);
      if (!res.ok) {
        setError(res.error ?? "Failed to save");
        setEnabled((s) => {
          const copy = new Set(s);
          if (next) copy.delete(groupId);
          else copy.add(groupId);
          return copy;
        });
      }
    });
  }

  if (groups.length === 0) {
    return <p className="text-sm text-muted-foreground">No groups yet.</p>;
  }

  return (
    <div className="space-y-2">
      {error ? (
        <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      ) : null}
      <div className="divide-y rounded-lg border">
        {groups.map((g) => (
          <label
            key={g.id}
            className="flex cursor-pointer items-center gap-3 p-3"
          >
            <Checkbox
              checked={enabled.has(g.id)}
              disabled={disabled || pending}
              onCheckedChange={(v) => toggle(g.id, v === true)}
            />
            <div>
              <p className="font-medium">{g.name}</p>
              <p className="text-xs text-muted-foreground">
                {g.description ?? g.slug}
              </p>
            </div>
          </label>
        ))}
      </div>
    </div>
  );
}
