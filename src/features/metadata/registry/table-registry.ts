"use server";

import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { metaTable } from "@/db/schema";
import { slugify } from "@/lib/utils";

const createTableSchema = z.object({
  name: z.string().min(1).max(100),
  pluralName: z.string().max(120).optional(),
  description: z.string().max(500).optional(),
});

export interface ActionResult {
  ok: boolean;
  error?: string;
  id?: string;
}

export async function createTable(
  _prev: ActionResult | undefined,
  formData: FormData,
): Promise<ActionResult> {
  const parsed = createTableSchema.safeParse({
    name: formData.get("name"),
    pluralName: formData.get("pluralName") || undefined,
    description: formData.get("description") || undefined,
  });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid" };
  }

  const { name, pluralName, description } = parsed.data;
  const slug = slugify(name);

  const existing = await db.query.metaTable.findFirst({
    where: eq(metaTable.slug, slug),
  });
  if (existing) {
    return { ok: false, error: `A table "${name}" already exists.` };
  }

  const [created] = await db
    .insert(metaTable)
    .values({
      name,
      slug,
      pluralName: pluralName ?? null,
      description: description ?? null,
    })
    .returning({ id: metaTable.id });

  return { ok: true, id: created.id };
}

export async function deleteTable(id: string): Promise<ActionResult> {
  const table = await db.query.metaTable.findFirst({
    where: eq(metaTable.id, id),
  });
  if (!table) return { ok: false, error: "Not found" };
  if (table.isSystem) {
    return { ok: false, error: "System tables cannot be deleted." };
  }

  await db.delete(metaTable).where(eq(metaTable.id, id));
  return { ok: true };
}
