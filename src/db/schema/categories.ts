import {
  pgTable,
  text,
  timestamp,
  boolean,
  integer,
  index,
  foreignKey,
} from "drizzle-orm/pg-core";

export const productCategory = pgTable(
  "product_category",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    parentId: text("parent_id"),
    name: text("name").notNull(),
    slug: text("slug").notNull().unique(),
    description: text("description"),
    isActive: boolean("is_active").notNull().default(true),
    ordinal: integer("ordinal").notNull().default(0),
    createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { mode: "date" })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => ({
    parentFk: foreignKey({
      columns: [t.parentId],
      foreignColumns: [t.id],
    }).onDelete("set null"),
    slugIdx: index("category_slug_idx").on(t.slug),
    parentIdx: index("category_parent_idx").on(t.parentId),
  }),
);
