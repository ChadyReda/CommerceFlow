"use server";

import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { metaRelationship, metaTable } from "@/db/schema";
import { slugify } from "@/lib/utils";

export interface ActionResult {
  ok: boolean;
  error?: string;
}

const createRelationshipSchema = z.object({
  name: z.string().min(1).max(100),
  targetTableId: z.string().min(1),
  type: z.enum(["oneToOne", "oneToMany", "manyToMany"]),
  sourceFieldId: z.string().optional(),
  targetFieldId: z.string().optional(),
  junctionTableId: z.string().optional(),
});

export async function createRelationship(
  sourceTableId: string,
  _prev: ActionResult | undefined,
  formData: FormData,
): Promise<ActionResult> {
  const sourceTable = await db.query.metaTable.findFirst({
    where: eq(metaTable.id, sourceTableId),
  });
  if (!sourceTable) return { ok: false, error: "Source table not found" };

  const parsed = createRelationshipSchema.safeParse({
    name: formData.get("name"),
    targetTableId: formData.get("targetTableId"),
    type: formData.get("type"),
    sourceFieldId: formData.get("sourceFieldId") || undefined,
    targetFieldId: formData.get("targetFieldId") || undefined,
    junctionTableId: formData.get("junctionTableId") || undefined,
  });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid" };
  }

  const { name, targetTableId, type, sourceFieldId, targetFieldId, junctionTableId } =
    parsed.data;

  const targetTable = await db.query.metaTable.findFirst({
    where: eq(metaTable.id, targetTableId),
  });
  if (!targetTable) return { ok: false, error: "Target table not found" };

  if (type === "manyToMany" && !junctionTableId) {
    return {
      ok: false,
      error: "Many-to-many relationships require a junction table.",
    };
  }

  const slug = slugify(name);

  const existing = await db.query.metaRelationship.findFirst({
    where: eq(metaRelationship.slug, slug),
  });
  if (existing) {
    return { ok: false, error: `A relationship "${name}" already exists.` };
  }

  await db.insert(metaRelationship).values({
    sourceTableId,
    targetTableId,
    sourceFieldId: sourceFieldId ?? null,
    targetFieldId: targetFieldId ?? null,
    junctionTableId: junctionTableId ?? null,
    type,
    name,
    slug,
  });

  return { ok: true };
}

export async function deleteRelationship(id: string): Promise<ActionResult> {
  const rel = await db.query.metaRelationship.findFirst({
    where: eq(metaRelationship.id, id),
  });
  if (!rel) return { ok: false, error: "Not found" };

  await db.delete(metaRelationship).where(eq(metaRelationship.id, id));
  return { ok: true };
}
