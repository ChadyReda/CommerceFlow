"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Link2, Plus } from "lucide-react";
import { createRelationship, type ActionResult } from "../registry/relationship-registry";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";

interface TableOption {
  id: string;
  name: string;
}

export function CreateRelationshipForm({
  sourceTableId,
  tables,
}: {
  sourceTableId: string;
  tables: TableOption[];
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState<
    ActionResult | undefined,
    FormData
  >(createRelationship.bind(null, sourceTableId), undefined);

  useEffect(() => {
    if (state?.ok) {
      setOpen(false);
      router.refresh();
    }
  }, [state, router]);

  if (!open) {
    return (
      <Button onClick={() => setOpen(true)} size="sm" variant="outline">
        <Link2 className="size-3" /> Add relationship
      </Button>
    );
  }

  return (
    <Card>
      <CardContent className="pt-6">
        <form action={action} className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              name="name"
              placeholder="Related Items"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="targetTableId">Target table</Label>
            <select
              id="targetTableId"
              name="targetTableId"
              required
              className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            >
              <option value="">Select table</option>
              {tables
                .filter((t) => t.id !== sourceTableId)
                .map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="type">Relationship type</Label>
            <select
              id="type"
              name="type"
              defaultValue="oneToMany"
              className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            >
              <option value="oneToOne">One to One</option>
              <option value="oneToMany">One to Many</option>
              <option value="manyToMany">Many to Many</option>
            </select>
          </div>
          {state?.error ? (
            <p className="text-sm text-destructive sm:col-span-2">
              {state.error}
            </p>
          ) : null}
          <div className="flex gap-2 sm:col-span-2">
            <Button type="submit" disabled={pending} size="sm">
              {pending ? "Adding\u2026" : "Add relationship"}
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
