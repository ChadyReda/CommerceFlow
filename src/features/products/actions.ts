"use server";

import { revalidatePath } from "next/cache";
import { eq, inArray } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { products, permissions, roles, rolePermissions, productTypeField, productCollection } from "@/db/schema";
import { requirePermission } from "@/features/permissions/lib/guard";
import { slugify } from "@/lib/utils";

export interface ActionResult {
  ok: boolean;
  error?: string;
}

const createProductSchema = z.object({
  name: z.string().min(1).max(200),
  description: z.string().optional(),
  price: z.coerce.number().min(0),
  compareAtPrice: z.coerce.number().min(0).optional(),
  typeId: z.string().optional(),
  categoryId: z.string().optional(),
  layoutId: z.string().optional(),
});

export async function createProduct(
  _prev: ActionResult | undefined,
  formData: FormData,
): Promise<ActionResult> {
  const user = await requirePermission("product:create");

  const parsed = createProductSchema.safeParse({
    name: formData.get("name"),
    description: formData.get("description") || undefined,
    price: formData.get("price") || 0,
    compareAtPrice: formData.get("compareAtPrice") || undefined,
    typeId: formData.get("typeId") || undefined,
    categoryId: formData.get("categoryId") || undefined,
    layoutId: formData.get("layoutId") || undefined,
  });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid" };
  }

  const { name, description, price, compareAtPrice, typeId, categoryId, layoutId } = parsed.data;
  const slug = slugify(name);

  const existing = await db.query.products.findFirst({
    where: eq(products.slug, slug),
  });
  if (existing) {
    return { ok: false, error: "A product with that name already exists." };
  }

  let customFields: Record<string, unknown> = {};

  if (typeId) {
    const typeFields = await db
      .select()
      .from(productTypeField)
      .where(eq(productTypeField.productTypeId, typeId));

    for (const field of typeFields) {
      const value = formData.get(`cf_${field.slug}`);
      if (field.fieldType === "multiSelect") {
        const all = formData.getAll(`cf_${field.slug}`) as string[];
        customFields[field.slug] = all.filter(Boolean);
      } else if (value !== null && value !== undefined && value !== "") {
        if (field.fieldType === "boolean") {
          customFields[field.slug] = value === "true";
        } else if (
          field.fieldType === "number" ||
          field.fieldType === "currency"
        ) {
          customFields[field.slug] = Number(value);
        } else {
          customFields[field.slug] = value;
        }
      }
    }
  }

  const [created] = await db
    .insert(products)
    .values({
      name,
      slug,
      description,
      price: String(price),
      compareAtPrice: compareAtPrice !== undefined ? String(compareAtPrice) : null,
      typeId: typeId ?? null,
      categoryId: categoryId ?? null,
      layoutId: layoutId ?? null,
      customFields,
      status: "active",
      createdBy: user.id,
    })
    .returning({ id: products.id, name: products.name, slug: products.slug });

  const collectionIds = formData.getAll("collectionIds") as string[];
  if (collectionIds.length > 0) {
    await db.insert(productCollection).values(
      collectionIds.map((id) => ({ productId: created.id, collectionId: id })),
    );
  }

  await autoCreateProductRole(created.id, created.name, created.slug);

  revalidatePath("/products");
  return { ok: true };
}

export async function updateProduct(
  productId: string,
  _prev: ActionResult | undefined,
  formData: FormData,
): Promise<ActionResult> {
  const user = await requirePermission("product:update");

  const name = formData.get("name") as string;
  const description = (formData.get("description") as string) || null;
  const price = formData.get("price") as string;
  const compareAtPrice = (formData.get("compareAtPrice") as string) || null;
  const status = formData.get("status") as string;
  const typeId = (formData.get("typeId") as string) || null;
  const categoryId = (formData.get("categoryId") as string) || null;
  const layoutId = (formData.get("layoutId") as string) || null;

  if (!name || !price) {
    return { ok: false, error: "Name and price are required." };
  }

  // Collect custom fields for the selected product type.
  let customFields: Record<string, unknown> = {};
  if (typeId) {
    const typeFields = await db
      .select()
      .from(productTypeField)
      .where(eq(productTypeField.productTypeId, typeId));

    for (const field of typeFields) {
      if (field.fieldType === "multiSelect") {
        const all = formData.getAll(`cf_${field.slug}`) as string[];
        customFields[field.slug] = all.filter(Boolean);
      } else {
        const value = formData.get(`cf_${field.slug}`);
        if (value !== null && value !== undefined && value !== "") {
          if (field.fieldType === "boolean") {
            customFields[field.slug] = value === "true";
          } else if (
            field.fieldType === "number" ||
            field.fieldType === "currency"
          ) {
            customFields[field.slug] = Number(value);
          } else {
            customFields[field.slug] = value;
          }
        }
      }
    }
  }

  await db
    .update(products)
    .set({
      name,
      description,
      price: String(price),
      compareAtPrice: compareAtPrice ? String(compareAtPrice) : null,
      status: status as typeof products.$inferSelect.status,
      typeId,
      categoryId,
      layoutId,
      customFields,
    })
    .where(eq(products.id, productId));

  const collectionIds = formData.getAll("collectionIds") as string[];
  await db.delete(productCollection).where(eq(productCollection.productId, productId));
  if (collectionIds.length > 0) {
    await db.insert(productCollection).values(
      collectionIds.map((id) => ({ productId, collectionId: id })),
    );
  }

  revalidatePath("/products");
  return { ok: true };
}

async function autoCreateProductRole(
  _productId: string,
  productName: string,
  productSlug: string,
) {
  const roleName = `${productName} Manager`;
  const roleSlug = slugify(roleName);

  const existingRole = await db.query.roles.findFirst({
    where: eq(roles.slug, roleSlug),
  });
  if (existingRole) return;

  const [role] = await db
    .insert(roles)
    .values({
      name: roleName,
      slug: roleSlug,
      description: `Manages the "${productName}" product`,
      priority: 10,
      isSystem: false,
    })
    .returning({ id: roles.id });

  const actions = ["create", "read", "update", "delete"];
  for (const action of actions) {
    const permSlug = `${productSlug}:${action}`;

    const existing = await db.query.permissions.findFirst({
      where: eq(permissions.slug, permSlug),
    });

    const perm = existing ?? (await db
      .insert(permissions)
      .values({
        slug: permSlug,
        resource: productSlug,
        action,
        category: "Products",
        description: `${action} the "${productName}" product`,
        isSystem: false,
      })
      .returning()
      .then((r) => r[0]));

    if (!perm) continue;

    await db
      .insert(rolePermissions)
      .values({ roleId: role.id, permissionId: perm.id, effect: "allow" })
      .onConflictDoNothing();
  }
}

export async function deleteProduct(id: string): Promise<ActionResult> {
  await requirePermission("product:delete");

  const product = await db.query.products.findFirst({
    where: eq(products.id, id),
  });
  if (!product) return { ok: false, error: "Not found" };

  const roleSlug = slugify(`${product.name} Manager`);

  const role = await db.query.roles.findFirst({
    where: eq(roles.slug, roleSlug),
  });

  const productPerms = await db
    .select({ id: permissions.id })
    .from(permissions)
    .where(eq(permissions.resource, product.slug));

  const permIds = productPerms.map((p) => p.id);

  if (permIds.length > 0) {
    await db.delete(permissions).where(inArray(permissions.id, permIds));
  }

  if (role) {
    await db.delete(roles).where(eq(roles.id, role.id));
  }

  await db.delete(products).where(eq(products.id, id));
  revalidatePath("/products");
  return { ok: true };
}
