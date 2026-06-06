"use server";

import { revalidatePath } from "next/cache";
import { eq, and, inArray } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import {
  formConfig,
  formTab,
  formSection,
  formFieldPlacement,
} from "@/db/schema";
import { requirePermission } from "@/features/permissions/lib/guard";
import { slugify } from "@/lib/utils";

export interface ActionResult {
  ok: boolean;
  error?: string;
  id?: string;
}

const createFormSchema = z.object({
  name: z.string().min(1).max(100),
  tableId: z.string().min(1),
});

export async function createForm(
  _prev: ActionResult | undefined,
  formData: FormData,
): Promise<ActionResult> {
  await requirePermission("permission:create");

  const parsed = createFormSchema.safeParse({
    name: formData.get("name"),
    tableId: formData.get("tableId"),
  });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid" };
  }

  const { name, tableId } = parsed.data;
  const slug = slugify(name);

  const existing = await db.query.formConfig.findFirst({
    where: eq(formConfig.slug, slug),
  });
  if (existing) {
    return { ok: false, error: `A form named "${name}" already exists.` };
  }

  const [created] = await db
    .insert(formConfig)
    .values({ name, slug, tableId })
    .returning({ id: formConfig.id });

  const [tab] = await db
    .insert(formTab)
    .values({ formId: created.id, label: "General", ordinal: 0 })
    .returning({ id: formTab.id });

  await db
    .insert(formSection)
    .values({ tabId: tab.id, label: "Details", columns: 1, ordinal: 0 });

  revalidatePath("/form-designer");
  return { ok: true, id: created.id };
}

export async function deleteForm(id: string): Promise<ActionResult> {
  await requirePermission("permission:delete");

  const f = await db.query.formConfig.findFirst({
    where: eq(formConfig.id, id),
  });
  if (!f) return { ok: false, error: "Not found" };

  await db.delete(formConfig).where(eq(formConfig.id, id));
  revalidatePath("/form-designer");
  return { ok: true };
}

export async function renameForm(
  id: string,
  name: string,
): Promise<ActionResult> {
  await requirePermission("permission:update");

  await db.update(formConfig).set({ name }).where(eq(formConfig.id, id));
  revalidatePath(`/form-designer/${id}`);
  return { ok: true };
}

const createTabSchema = z.object({
  label: z.string().min(1).max(50),
  ordinal: z.coerce.number().min(0),
});

export async function createTab(
  formId: string,
  _prev: ActionResult | undefined,
  formData: FormData,
): Promise<ActionResult> {
  await requirePermission("permission:update");

  const parsed = createTabSchema.safeParse({
    label: formData.get("label"),
    ordinal: formData.get("ordinal") || "0",
  });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid" };
  }

  const { label, ordinal } = parsed.data;

  const [created] = await db
    .insert(formTab)
    .values({ formId, label, ordinal })
    .returning({ id: formTab.id });

  await db
    .insert(formSection)
    .values({ tabId: created.id, label: "Details", columns: 1, ordinal: 0 });

  revalidatePath(`/form-designer/${formId}`);
  return { ok: true, id: created.id };
}

export async function renameTab(
  tabId: string,
  label: string,
): Promise<ActionResult> {
  await requirePermission("permission:update");
  await db.update(formTab).set({ label }).where(eq(formTab.id, tabId));

  const tab = await db.query.formTab.findFirst({
    where: eq(formTab.id, tabId),
  });
  if (tab) revalidatePath(`/form-designer/${tab.formId}`);

  return { ok: true };
}

export async function deleteTab(tabId: string): Promise<ActionResult> {
  await requirePermission("permission:update");

  const tab = await db.query.formTab.findFirst({
    where: eq(formTab.id, tabId),
  });
  if (!tab) return { ok: false, error: "Tab not found" };

  await db.delete(formTab).where(eq(formTab.id, tabId));
  revalidatePath(`/form-designer/${tab.formId}`);
  return { ok: true };
}

export async function reorderTab(
  tabId: string,
  ordinal: number,
): Promise<ActionResult> {
  await requirePermission("permission:update");
  await db.update(formTab).set({ ordinal }).where(eq(formTab.id, tabId));
  return { ok: true };
}

// ── Sections ──────────────────────────────────────────────────────────────

export async function createSection(
  tabId: string,
  _prev: ActionResult | undefined,
  formData: FormData,
): Promise<ActionResult> {
  await requirePermission("permission:update");

  const label = (formData.get("label") as string) || null;
  const columns = parseInt(formData.get("columns") as string, 10) || 1;
  const ordinal = parseInt(formData.get("ordinal") as string, 10) || 0;

  const [created] = await db
    .insert(formSection)
    .values({ tabId, label, columns, ordinal })
    .returning({ id: formSection.id });

  const tab = await db.query.formTab.findFirst({
    where: eq(formTab.id, tabId),
  });
  if (tab) revalidatePath(`/form-designer/${tab.formId}`);

  return { ok: true, id: created.id };
}

export async function updateSection(
  sectionId: string,
  data: { label?: string | null; columns?: number },
): Promise<ActionResult> {
  await requirePermission("permission:update");
  await db
    .update(formSection)
    .set(data)
    .where(eq(formSection.id, sectionId));

  const section = await db.query.formSection.findFirst({
    where: eq(formSection.id, sectionId),
    with: { tab: true },
  });
  if (section?.tab)
    revalidatePath(`/form-designer/${section.tab.formId}`);

  return { ok: true };
}

export async function deleteSection(sectionId: string): Promise<ActionResult> {
  await requirePermission("permission:update");

  const section = await db.query.formSection.findFirst({
    where: eq(formSection.id, sectionId),
    with: { tab: true },
  });
  if (!section) return { ok: false, error: "Section not found" };

  await db.delete(formSection).where(eq(formSection.id, sectionId));

  if (section.tab) revalidatePath(`/form-designer/${section.tab.formId}`);
  return { ok: true };
}

// ── Field Placements ──────────────────────────────────────────────────────

export async function placeField(
  sectionId: string,
  _prev: ActionResult | undefined,
  formData: FormData,
): Promise<ActionResult> {
  await requirePermission("permission:update");

  const fieldId = formData.get("fieldId") as string;
  if (!fieldId) return { ok: false, error: "Field is required" };

  const section = await db.query.formSection.findFirst({
    where: eq(formSection.id, sectionId),
    with: { tab: true },
  });
  if (!section) return { ok: false, error: "Section not found" };

  const existing = await db.query.formFieldPlacement.findFirst({
    where: and(
      eq(formFieldPlacement.sectionId, sectionId),
      eq(formFieldPlacement.fieldId, fieldId),
    ),
  });
  if (existing) {
    return { ok: false, error: "Field already placed in this section." };
  }

  const maxOrdinal = await db
    .select({ max: formFieldPlacement.ordinal })
    .from(formFieldPlacement)
    .where(eq(formFieldPlacement.sectionId, sectionId))
    .orderBy((t) => t.max)
    .limit(1)
    .then((rows) => rows[0]?.max ?? -1);

  await db.insert(formFieldPlacement).values({
    sectionId,
    fieldId,
    columnIndex: 0,
    ordinal: maxOrdinal + 1,
  });

  if (section.tab) revalidatePath(`/form-designer/${section.tab.formId}`);
  return { ok: true };
}

export async function removeField(
  placementId: string,
): Promise<ActionResult> {
  await requirePermission("permission:update");

  const placement = await db.query.formFieldPlacement.findFirst({
    where: eq(formFieldPlacement.id, placementId),
    with: {
      section: { with: { tab: true } },
    },
  });
  if (!placement) return { ok: false, error: "Placement not found" };

  await db
    .delete(formFieldPlacement)
    .where(eq(formFieldPlacement.id, placementId));

  if (placement.section?.tab)
    revalidatePath(`/form-designer/${placement.section.tab.formId}`);

  return { ok: true };
}

export async function updateFieldPlacement(
  placementId: string,
  data: {
    columnIndex?: number;
    ordinal?: number;
    required?: boolean | null;
    readOnly?: boolean | null;
    hidden?: boolean | null;
    label?: string | null;
    placeholder?: string | null;
    helpText?: string | null;
    conditions?: unknown;
  },
): Promise<ActionResult> {
  await requirePermission("permission:update");
  await db
    .update(formFieldPlacement)
    .set(data)
    .where(eq(formFieldPlacement.id, placementId));

  const placement = await db.query.formFieldPlacement.findFirst({
    where: eq(formFieldPlacement.id, placementId),
    with: {
      section: { with: { tab: true } },
    },
  });
  if (placement?.section?.tab)
    revalidatePath(`/form-designer/${placement.section.tab.formId}`);

  return { ok: true };
}

export async function reorderField(
  placementId: string,
  ordinal: number,
): Promise<ActionResult> {
  await requirePermission("permission:update");
  await db
    .update(formFieldPlacement)
    .set({ ordinal })
    .where(eq(formFieldPlacement.id, placementId));
  return { ok: true };
}
