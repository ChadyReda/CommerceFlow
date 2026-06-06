"use client";

import { useState, useTransition } from "react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

export type Effect = "allow" | "deny";
type Cell = Effect | "none";

export interface MatrixPermission {
  id: string;
  slug: string;
  description: string | null;
}

export interface MatrixCategory {
  category: string;
  items: MatrixPermission[];
}

interface PermissionMatrixProps {
  categories: MatrixCategory[];
  /** Current bindings: permissionId -> effect. */
  initial: Record<string, Effect>;
  /** Server action that persists a single change. */
  setter: (
    permissionId: string,
    effect: Cell,
  ) => Promise<{ ok: boolean; error?: string }>;
  disabled?: boolean;
}

/**
 * Three-state permission editor. Each permission can be left unset (default
 * deny), explicitly Allowed, or explicitly Denied. Denies always win during
 * resolution, which makes them useful for carving exceptions out of a broad
 * allow inherited elsewhere.
 */
export function PermissionMatrix({
  categories,
  initial,
  setter,
  disabled,
}: PermissionMatrixProps) {
  const [state, setState] = useState<Record<string, Cell>>(() => {
    const next: Record<string, Cell> = {};
    for (const cat of categories)
      for (const p of cat.items) next[p.id] = initial[p.id] ?? "none";
    return next;
  });
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function change(permissionId: string, effect: Cell) {
    const prev = state[permissionId];
    setState((s) => ({ ...s, [permissionId]: effect }));
    setError(null);
    start(async () => {
      const res = await setter(permissionId, effect);
      if (!res.ok) {
        setError(res.error ?? "Failed to save");
        setState((s) => ({ ...s, [permissionId]: prev })); // revert
      }
    });
  }

  return (
    <div className="space-y-6">
      {error ? (
        <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      ) : null}
      {categories.map((cat) => (
        <div key={cat.category} className="space-y-2">
          <h3 className="text-sm font-medium text-muted-foreground">
            {cat.category}
          </h3>
          <div className="divide-y rounded-lg border">
            {cat.items.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between gap-4 p-3"
              >
                <div className="min-w-0">
                  <p className="font-mono text-xs">{p.slug}</p>
                  {p.description ? (
                    <p className="truncate text-xs text-muted-foreground">
                      {p.description}
                    </p>
                  ) : null}
                </div>
                <TriToggle
                  value={state[p.id]}
                  disabled={disabled || pending}
                  onChange={(e) => change(p.id, e)}
                />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function TriToggle({
  value,
  onChange,
  disabled,
}: {
  value: Cell;
  onChange: (e: Cell) => void;
  disabled?: boolean;
}) {
  const options: { key: Cell; label: string }[] = [
    { key: "none", label: "Unset" },
    { key: "allow", label: "Allow" },
    { key: "deny", label: "Deny" },
  ];
  return (
    <div className="flex shrink-0 overflow-hidden rounded-md border">
      {options.map((o) => {
        const active = value === o.key;
        return (
          <button
            key={o.key}
            type="button"
            disabled={disabled}
            onClick={() => onChange(o.key)}
            className={cn(
              "px-3 py-1 text-xs font-medium transition-colors disabled:opacity-50",
              active
                ? o.key === "allow"
                  ? "bg-primary text-primary-foreground"
                  : o.key === "deny"
                    ? "bg-destructive text-destructive-foreground"
                    : "bg-muted text-foreground"
                : "hover:bg-accent",
            )}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

/** Small helper to render an effect as a badge in read-only contexts. */
export function EffectBadge({ effect }: { effect: Effect }) {
  return (
    <Badge variant={effect === "allow" ? "default" : "destructive"}>
      {effect}
    </Badge>
  );
}
