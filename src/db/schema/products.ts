import {
  pgTable,
  text,
  timestamp,
  pgEnum,
  index,
  numeric,
  jsonb,
} from "drizzle-orm/pg-core";
import { users } from "./auth";
import { productType } from "./product-types";
import { productLayout } from "./product-layout";
import { productCategory } from "./categories";

export const productStatus = pgEnum("product_status", [
  "active",
  "draft",
  "archived",
]);

export const products = pgTable(
  "product",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    name: text("name").notNull(),
    slug: text("slug").notNull().unique(),
    description: text("description"),
    price: numeric("price", { precision: 10, scale: 2 }).notNull().default("0"),
    compareAtPrice: numeric("compare_at_price", { precision: 10, scale: 2 }),
    typeId: text("type_id").references(() => productType.id, {
      onDelete: "set null",
    }),
    layoutId: text("layout_id").references(() => productLayout.id, {
      onDelete: "set null",
    }),
    categoryId: text("category_id").references(() => productCategory.id, {
      onDelete: "set null",
    }),
    customFields: jsonb("custom_fields").notNull().default({}),
    status: productStatus("status").notNull().default("draft"),
    createdBy: text("created_by")
      .notNull()
      .references(() => users.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { mode: "date" })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [index("product_slug_idx").on(t.slug)],
);
