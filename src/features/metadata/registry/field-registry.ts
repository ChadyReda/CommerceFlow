"use server";

import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { metaField, metaTable } from "@/db/schema";
import { slugify } from "@/lib/utils";
import type { FieldType, SelectOption, FieldConfig } from "./types";
import { FIELD_TYPE_META } from "./types";

export interface ActionResult {
  ok: boolean;
  error?: string;
}

const createFieldSchema = z.object({
  name: z.string().min(1).max(100),
  fieldType: z.string().min(1),
  required: z.coerce.boolean().optional(),
  unique: z.coerce.boolean().optional(),
  defaultValue: z.string().optional(),
  placeholder: z.string().optional(),
  helpText: z.string().optional(),
  ordinal: z.coerce.number().int().min(0).optional(),
  options: z.string().optional(),
  config: z.string().optional(),
});

export async function createField(
  tableId: string,
  _prev: ActionResult | undefined,
  formData: FormData,
): Promise<ActionResult> {
  const table = await db.query.metaTable.findFirst({
    where: eq(metaTable.id, tableId),
  });
  if (!table) return { ok: false, error: "Table not found" };

  const parsed = createFieldSchema.safeParse({
    name: formData.get("name"),
    fieldType: formData.get("fieldType"),
    required: formData.get("required") || undefined,
    unique: formData.get("unique") || undefined,
    defaultValue: formData.get("defaultValue") || undefined,
    placeholder: formData.get("placeholder") || undefined,
    helpText: formData.get("helpText") || undefined,
    ordinal: formData.get("ordinal") || undefined,
    options: formData.get("options") || undefined,
    config: formData.get("config") || undefined,
  });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid" };
  }

  const {
    name,
    fieldType,
    required,
    unique,
    defaultValue,
    placeholder,
    helpText,
    ordinal,
    options,
    config,
  } = parsed.data;

  if (!(fieldType in FIELD_TYPE_META)) {
    return { ok: false, error: `Unknown field type "${fieldType}".` };
  }

  const slug = slugify(name);

  const existing = await db.query.metaField.findFirst({
    where: and(eq(metaField.tableId, tableId), eq(metaField.slug, slug)),
  });
  if (existing) {
    return {
      ok: false,
      error: `A field "${name}" already exists on this table.`,
    };
  }

  const meta = FIELD_TYPE_META[fieldType as FieldType];
  let parsedOptions: SelectOption[] | null = null;
  let parsedConfig: FieldConfig | null = null;

  if (meta.hasOptions && options) {
    try {
      parsedOptions = JSON.parse(options) as SelectOption[];
    } catch {
      return { ok: false, error: "Options must be valid JSON." };
    }
  }

  if (meta.hasConfig && config) {
    try {
      parsedConfig = JSON.parse(config) as FieldConfig;
    } catch {
      return { ok: false, error: "Config must be valid JSON." };
    }
  }

  await db.insert(metaField).values({
    tableId,
    name,
    slug,
    fieldType,
    required: required ?? false,
    unique: unique ?? false,
    defaultValue: defaultValue ?? null,
    placeholder: placeholder ?? null,
    helpText: helpText ?? null,
    ordinal: ordinal ?? 0,
    options: parsedOptions,
    config: parsedConfig,
  });

  return { ok: true };
}

export async function updateField(
  fieldId: string,
  formData: FormData,
): Promise<ActionResult> {
  const name = formData.get("name") as string | null;
  const required = formData.get("required") === "true";
  const unique = formData.get("unique") === "true";
  const placeholder = (formData.get("placeholder") as string) || null;
  const helpText = (formData.get("helpText") as string) || null;
  const ordinal = parseInt(formData.get("ordinal") as string, 10) || 0;

  const field = await db.query.metaField.findFirst({
    where: eq(metaField.id, fieldId),
  });
  if (!field) return { ok: false, error: "Field not found" };
  if (field.isSystem) {
    return { ok: false, error: "System fields cannot be edited." };
  }

  await db
    .update(metaField)
    .set({
      ...(name ? { name, slug: slugify(name) } : {}),
      required,
      unique,
      placeholder,
      helpText,
      ordinal,
    })
    .where(eq(metaField.id, fieldId));

  return { ok: true };
}

export async function deleteField(fieldId: string): Promise<ActionResult> {
  const field = await db.query.metaField.findFirst({
    where: eq(metaField.id, fieldId),
  });
  if (!field) return { ok: false, error: "Not found" };
  if (field.isSystem) {
    return { ok: false, error: "System fields cannot be deleted." };
  }

  await db.delete(metaField).where(eq(metaField.id, fieldId));
  return { ok: true };
}

export async function reorderFields(
  fieldIds: string[],
): Promise<ActionResult> {
  for (let i = 0; i < fieldIds.length; i++) {
    await db
      .update(metaField)
      .set({ ordinal: i })
      .where(eq(metaField.id, fieldIds[i]));
  }
  return { ok: true };
}
