import "server-only";
import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { productType, productTypeField } from "@/db/schema";

export type ProductTypeRow = typeof productType.$inferSelect;
export type ProductTypeFieldRow = typeof productTypeField.$inferSelect;

export interface ProductTypeWithFields extends ProductTypeRow {
  fields: ProductTypeFieldRow[];
}

export async function listProductTypes() {
  return db
    .select()
    .from(productType)
    .orderBy(asc(productType.name));
}

export async function getProductType(id: string) {
  return db.query.productType.findFirst({
    where: eq(productType.id, id),
    with: {
      fields: {
        orderBy: (fields, { asc }) => [asc(fields.ordinal)],
      },
    },
  });
}

export async function getProductTypeFields(typeId: string) {
  return db
    .select()
    .from(productTypeField)
    .where(eq(productTypeField.productTypeId, typeId))
    .orderBy(asc(productTypeField.ordinal));
}
