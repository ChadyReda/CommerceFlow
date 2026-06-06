"use client";

import { useState, useTransition } from "react";
import { cn } from "@/lib/utils";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";

export interface ToggleRole {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  priority: number;
  isSystem: boolean;
}

interface RoleToggleListProps {
  roles: ToggleRole[];
  /** Role ids currently enabled for the subject. */
  enabledIds: string[];
  /** Persists a single change. */
  setter: (
    roleId: string,
    enabled: boolean,
  ) => Promise<{ ok: boolean; error?: string }>;
  /** Slugs the current actor may not assign (e.g. roles above their level). */
  lockedSlugs?: string[];
}

/** A checkbox list for assigning/unassigning roles to a user or group. */
export function RoleToggleList({
  roles,
  enabledIds,
  setter,
  lockedSlugs = [],
}: RoleToggleListProps) {
  const [enabled, setEnabled] = useState<Set<string>>(
    () => new Set(enabledIds),
  );
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function toggle(roleId: string, next: boolean) {
    setError(null);
    setEnabled((s) => {
      const copy = new Set(s);
      if (next) copy.add(roleId);
      else copy.delete(roleId);
      return copy;
    });
    start(async () => {
      const res = await setter(roleId, next);
      if (!res.ok) {
        setError(res.error ?? "Failed to save");
        setEnabled((s) => {
          const copy = new Set(s);
          if (next) copy.delete(roleId);
          else copy.add(roleId);
          return copy;
        });
      }
    });
  }

  return (
    <div className="space-y-2">
      {error ? (
        <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      ) : null}
      <div className="divide-y rounded-lg border">
        {roles.map((role) => {
          const locked = lockedSlugs.includes(role.slug);
          const checked = enabled.has(role.id);
          return (
            <label
              key={role.id}
              className={cn(
                "flex cursor-pointer items-center gap-3 p-3",
                locked && "cursor-not-allowed opacity-60",
              )}
            >
              <Checkbox
                checked={checked}
                disabled={locked || pending}
                onCheckedChange={(v) => toggle(role.id, v === true)}
              />
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-medium">{role.name}</span>
                  {role.isSystem ? (
                    <Badge variant="secondary">Built-in</Badge>
                  ) : null}
                </div>
                <p className="text-xs text-muted-foreground">
                  {role.description ?? role.slug}
                </p>
              </div>
              <span className="text-xs text-muted-foreground">
                priority {role.priority}
              </span>
            </label>
          );
        })}
      </div>
    </div>
  );
}
