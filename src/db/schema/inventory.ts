import {
  pgTable,
  text,
  timestamp,
  integer,
  index,
  pgEnum,
} from "drizzle-orm/pg-core";
import { products } from "./products";
import { users } from "./auth";

export const transactionType = pgEnum("transaction_type", [
  "adjustment",
  "restock",
  "sale",
  "return",
  "transfer",
]);

export const inventoryItem = pgTable(
  "inventory_item",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    productId: text("product_id")
      .notNull()
      .unique()
      .references(() => products.id, { onDelete: "cascade" }),
    quantity: integer("quantity").notNull().default(0),
    lowStockThreshold: integer("low_stock_threshold").notNull().default(5),
    createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { mode: "date" })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [index("inv_product_idx").on(t.productId)],
);

export const inventoryTransaction = pgTable(
  "inventory_transaction",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    itemId: text("item_id")
      .notNull()
      .references(() => inventoryItem.id, { onDelete: "cascade" }),
    type: transactionType("type").notNull(),
    quantity: integer("quantity").notNull(),
    note: text("note"),
    createdBy: text("created_by").references(() => users.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at", { mode: "date" })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("inv_txn_item_idx").on(t.itemId),
    index("inv_txn_created_idx").on(t.createdAt),
  ],
);
