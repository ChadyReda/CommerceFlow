import {
  pgTable,
  text,
  timestamp,
  boolean,
  integer,
  jsonb,
  index,
} from "drizzle-orm/pg-core";
import { users } from "./auth";

export const metaTable = pgTable(
  "meta_table",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    name: text("name").notNull(),
    slug: text("slug").notNull().unique(),
    pluralName: text("plural_name"),
    description: text("description"),
    isSystem: boolean("is_system").notNull().default(false),
    createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { mode: "date" })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [index("meta_table_slug_idx").on(t.slug)],
);

export const metaField = pgTable(
  "meta_field",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    tableId: text("table_id")
      .notNull()
      .references(() => metaTable.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    slug: text("slug").notNull(),
    fieldType: text("field_type").notNull(),
    required: boolean("required").notNull().default(false),
    unique: boolean("unique").notNull().default(false),
    defaultValue: text("default_value"),
    options: jsonb("options"),
    config: jsonb("config"),
    placeholder: text("placeholder"),
    helpText: text("help_text"),
    ordinal: integer("ordinal").notNull().default(0),
    isSystem: boolean("is_system").notNull().default(false),
    createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { mode: "date" })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [
    index("meta_field_table_idx").on(t.tableId),
    index("meta_field_slug_idx").on(t.slug),
  ],
);

export const metaRelationship = pgTable(
  "meta_relationship",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    sourceTableId: text("source_table_id")
      .notNull()
      .references(() => metaTable.id, { onDelete: "cascade" }),
    targetTableId: text("target_table_id")
      .notNull()
      .references(() => metaTable.id, { onDelete: "cascade" }),
    sourceFieldId: text("source_field_id")
      .references(() => metaField.id, { onDelete: "set null" }),
    targetFieldId: text("target_field_id")
      .references(() => metaField.id, { onDelete: "set null" }),
    junctionTableId: text("junction_table_id")
      .references(() => metaTable.id, { onDelete: "set null" }),
    type: text("type", { enum: ["oneToOne", "oneToMany", "manyToMany"] })
      .notNull()
      .default("oneToMany"),
    name: text("name").notNull(),
    slug: text("slug").notNull(),
    isSystem: boolean("is_system").notNull().default(false),
    createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { mode: "date" })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [
    index("meta_rel_source_idx").on(t.sourceTableId),
    index("meta_rel_target_idx").on(t.targetTableId),
  ],
);

export const metaRecord = pgTable(
  "meta_record",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    tableId: text("table_id")
      .notNull()
      .references(() => metaTable.id, { onDelete: "cascade" }),
    data: jsonb("data").notNull().default({}),
    createdBy: text("created_by").references(() => users.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { mode: "date" })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [
    index("meta_record_table_idx").on(t.tableId),
  ],
);
