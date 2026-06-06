"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";
import type { ConditionGroup, ConditionRule, ConditionOperator } from "../types";
import type { FieldMeta } from "@/features/form-designer/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const OPERATORS: { value: ConditionOperator; label: string }[] = [
  { value: "equals", label: "=" },
  { value: "notEquals", label: "≠" },
  { value: "greaterThan", label: ">" },
  { value: "lessThan", label: "<" },
  { value: "greaterOrEqual", label: "≥" },
  { value: "lessOrEqual", label: "≤" },
  { value: "contains", label: "contains" },
  { value: "startsWith", label: "starts with" },
  { value: "endsWith", label: "ends with" },
  { value: "isEmpty", label: "is empty" },
  { value: "isNotEmpty", label: "is not empty" },
  { value: "in", label: "in" },
  { value: "notIn", label: "not in" },
];

interface ConditionBuilderProps {
  conditions: ConditionGroup[];
  availableFields: FieldMeta[];
  onChange: (conditions: ConditionGroup[]) => void;
}

let _ruleId = 0;
let _groupId = 0;
function uid(prefix: string) {
  if (prefix === "g") return `g_${++_groupId}`;
  return `r_${++_ruleId}`;
}

export function ConditionBuilder({
  conditions,
  availableFields,
  onChange,
}: ConditionBuilderProps) {
  function addGroup() {
    onChange([
      ...conditions,
      {
        id: uid("g"),
        logic: "all",
        rules: [{ id: uid("r"), fieldSlug: "", operator: "equals", value: "" }],
      },
    ]);
  }

  function updateGroup(groupId: string, patch: Partial<ConditionGroup>) {
    onChange(
      conditions.map((g) => (g.id === groupId ? { ...g, ...patch } : g)),
    );
  }

  function removeGroup(groupId: string) {
    onChange(conditions.filter((g) => g.id !== groupId));
  }

  function addRule(groupId: string) {
    onChange(
      conditions.map((g) =>
        g.id === groupId
          ? {
              ...g,
              rules: [
                ...g.rules,
                { id: uid("r"), fieldSlug: "", operator: "equals", value: "" },
              ],
            }
          : g,
      ),
    );
  }

  function updateRule(
    groupId: string,
    ruleId: string,
    patch: Partial<ConditionRule>,
  ) {
    onChange(
      conditions.map((g) =>
        g.id === groupId
          ? {
              ...g,
              rules: g.rules.map((r) =>
                r.id === ruleId ? { ...r, ...patch } : r,
              ),
            }
          : g,
      ),
    );
  }

  function removeRule(groupId: string, ruleId: string) {
    onChange(
      conditions.map((g) =>
        g.id === groupId
          ? { ...g, rules: g.rules.filter((r) => r.id !== ruleId) }
          : g,
      ),
    );
  }

  const showValue = (op: ConditionOperator) =>
    op !== "isEmpty" && op !== "isNotEmpty";

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <Label className="text-xs font-medium">Visibility Conditions</Label>
        <Button size="sm" variant="ghost" className="h-6 text-xs" onClick={addGroup}>
          <Plus className="size-3 mr-1" /> Add condition
        </Button>
      </div>

      {conditions.length === 0 && (
        <p className="text-xs text-muted-foreground">
          No conditions. Field is always visible.
        </p>
      )}

      {conditions.map((group, gi) => (
        <Card key={group.id} className="relative">
          <CardContent className="p-3 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground font-medium">
                  {gi === 0 ? "IF" : "AND IF"}
                </span>
                <select
                  value={group.logic}
                  onChange={(e) =>
                    updateGroup(group.id, {
                      logic: e.target.value as "all" | "any",
                    })
                  }
                  className="h-6 rounded border border-input bg-transparent px-1 text-xs"
                >
                  <option value="all">All</option>
                  <option value="any">Any</option>
                </select>
                <span className="text-xs text-muted-foreground">of:</span>
              </div>
              <div className="flex items-center gap-1">
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-6 text-xs"
                  onClick={() => addRule(group.id)}
                >
                  <Plus className="size-3 mr-1" /> Rule
                </Button>
                <button
                  type="button"
                  onClick={() => removeGroup(group.id)}
                  className="rounded p-0.5 text-muted-foreground hover:bg-accent"
                >
                  <X className="size-3" />
                </button>
              </div>
            </div>

            {group.rules.map((rule, ri) => {
              const needsValue = showValue(rule.operator);

              return (
                <div
                  key={rule.id}
                  className="flex flex-wrap items-center gap-1.5"
                >
                  {ri > 0 && (
                    <span className="text-xs text-muted-foreground font-medium w-6 text-center">
                      {group.logic === "all" ? "AND" : "OR"}
                    </span>
                  )}

                  <select
                    value={rule.fieldSlug}
                    onChange={(e) =>
                      updateRule(group.id, rule.id, {
                        fieldSlug: e.target.value,
                      })
                    }
                    className="h-7 rounded border border-input bg-transparent px-1 text-xs min-w-24"
                  >
                    <option value="">Field\u2026</option>
                    {availableFields.map((f) => (
                      <option key={f.id} value={f.slug}>
                        {f.name}
                      </option>
                    ))}
                  </select>

                  <select
                    value={rule.operator}
                    onChange={(e) =>
                      updateRule(group.id, rule.id, {
                        operator: e.target.value as ConditionOperator,
                      })
                    }
                    className="h-7 rounded border border-input bg-transparent px-1 text-xs"
                  >
                    {OPERATORS.map((op) => (
                      <option key={op.value} value={op.value}>
                        {op.label}
                      </option>
                    ))}
                  </select>

                  {needsValue ? (
                    <Input
                      value={String(rule.value ?? "")}
                      onChange={(e) =>
                        updateRule(group.id, rule.id, { value: e.target.value })
                      }
                      className="h-7 w-24 text-xs"
                      placeholder="value"
                    />
                  ) : (
                    <span className="text-xs text-muted-foreground italic px-1">
                      (no value)
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={() => removeRule(group.id, rule.id)}
                    className="rounded p-0.5 text-muted-foreground hover:bg-accent"
                  >
                    <X className="size-3" />
                  </button>
                </div>
              );
            })}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
