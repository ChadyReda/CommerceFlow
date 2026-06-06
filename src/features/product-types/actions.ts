"use server";

import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { productType, productTypeField } from "@/db/schema";
import { requirePermission } from "@/features/permissions/lib/guard";
import { slugify } from "@/lib/utils";

export interface ActionResult {
  ok: boolean;
  error?: string;
  id?: string;
}

const createTypeSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
});

export async function createProductType(
  _prev: ActionResult | undefined,
  formData: FormData,
): Promise<ActionResult> {
  await requirePermission("product:create");

  const parsed = createTypeSchema.safeParse({
    name: formData.get("name"),
    description: formData.get("description") || undefined,
  });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid" };
  }

  const { name, description } = parsed.data;
  const slug = slugify(name);

  const existing = await db.query.productType.findFirst({
    where: eq(productType.slug, slug),
  });
  if (existing) {
    return { ok: false, error: `A type "${name}" already exists.` };
  }

  const [created] = await db
    .insert(productType)
    .values({ name, slug, description: description ?? null })
    .returning({ id: productType.id });

  return { ok: true, id: created.id };
}

export async function deleteProductType(id: string): Promise<ActionResult> {
  await requirePermission("product:delete");

  const pt = await db.query.productType.findFirst({
    where: eq(productType.id, id),
  });
  if (!pt) return { ok: false, error: "Not found" };
  if (pt.isSystem) {
    return { ok: false, error: "System types cannot be deleted." };
  }

  await db.delete(productType).where(eq(productType.id, id));
  revalidatePath("/product-types");
  return { ok: true };
}

export async function createTypeField(
  typeId: string,
  _prev: ActionResult | undefined,
  formData: FormData,
): Promise<ActionResult> {
  await requirePermission("product:update");

  const pt = await db.query.productType.findFirst({
    where: eq(productType.id, typeId),
  });
  if (!pt) return { ok: false, error: "Product type not found" };

  const name = formData.get("name") as string;
  const fieldType = formData.get("fieldType") as string;
  const required = formData.get("required") === "true";
  const placeholder = (formData.get("placeholder") as string) || null;
  const optionsRaw = formData.get("options") as string | null;
  const configRaw = formData.get("config") as string | null;
  const ordinal = parseInt(formData.get("ordinal") as string, 10) || 0;

  if (!name || !fieldType) {
    return { ok: false, error: "Name and field type are required." };
  }

  const slug = slugify(name);

  const existing = await db.query.productTypeField.findFirst({
    where: and(
      eq(productTypeField.productTypeId, typeId),
      eq(productTypeField.slug, slug),
    ),
  });
  if (existing) {
    return { ok: false, error: `A field "${name}" already exists on this type.` };
  }

  let options = null;
  if (optionsRaw) {
    try {
      options = JSON.parse(optionsRaw);
    } catch {
      return { ok: false, error: "Options must be valid JSON." };
    }
  }

  let config = null;
  if (configRaw) {
    try {
      config = JSON.parse(configRaw);
    } catch {
      return { ok: false, error: "Config must be valid JSON." };
    }
  }

  await db.insert(productTypeField).values({
    productTypeId: typeId,
    name,
    slug,
    fieldType,
    required,
    options,
    config,
    placeholder,
    ordinal,
  });

  revalidatePath(`/product-types/${typeId}`);
  return { ok: true };
}

export async function deleteTypeField(fieldId: string): Promise<ActionResult> {
  await requirePermission("product:update");

  const field = await db.query.productTypeField.findFirst({
    where: eq(productTypeField.id, fieldId),
  });
  if (!field) return { ok: false, error: "Not found" };

  await db.delete(productTypeField).where(eq(productTypeField.id, fieldId));
  revalidatePath(`/product-types/${field.productTypeId}`);
  return { ok: true };
}

export async function updateTypeField(
  fieldId: string,
  _prev: ActionResult | undefined,
  formData: FormData,
): Promise<ActionResult> {
  await requirePermission("product:update");

  const field = await db.query.productTypeField.findFirst({
    where: eq(productTypeField.id, fieldId),
  });
  if (!field) return { ok: false, error: "Not found" };

  const name = formData.get("name") as string;
  const fieldType = formData.get("fieldType") as string;
  const required = formData.get("required") === "true";
  const placeholder = (formData.get("placeholder") as string) || null;
  const optionsRaw = formData.get("options") as string | null;
  const ordinal = parseInt(formData.get("ordinal") as string, 10) || 0;

  if (!name || !fieldType) {
    return { ok: false, error: "Name and field type are required." };
  }

  let options = field.options;
  if (optionsRaw) {
    try {
      options = JSON.parse(optionsRaw);
    } catch {
      return { ok: false, error: "Options must be valid JSON." };
    }
  }

  await db
    .update(productTypeField)
    .set({
      name,
      fieldType,
      required,
      placeholder,
      options,
      ordinal,
    })
    .where(eq(productTypeField.id, fieldId));

  revalidatePath(`/product-types/${field.productTypeId}`);
  return { ok: true };
}
