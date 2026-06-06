import {
  pgTable,
  text,
  timestamp,
  boolean,
  integer,
  jsonb,
  index,
} from "drizzle-orm/pg-core";
import { metaTable, metaField } from "./metadata";

export const formConfig = pgTable(
  "form_config",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    tableId: text("table_id")
      .notNull()
      .references(() => metaTable.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    slug: text("slug").notNull().unique(),
    createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { mode: "date" })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [index("form_config_table_idx").on(t.tableId)],
);

export const formTab = pgTable(
  "form_tab",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    formId: text("form_id")
      .notNull()
      .references(() => formConfig.id, { onDelete: "cascade" }),
    label: text("label").notNull(),
    ordinal: integer("ordinal").notNull().default(0),
    createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
  },
  (t) => [index("form_tab_form_idx").on(t.formId)],
);

export const formSection = pgTable(
  "form_section",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    tabId: text("tab_id")
      .notNull()
      .references(() => formTab.id, { onDelete: "cascade" }),
    label: text("label"),
    columns: integer("columns").notNull().default(1),
    ordinal: integer("ordinal").notNull().default(0),
    createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
  },
  (t) => [index("form_section_tab_idx").on(t.tabId)],
);

export const formFieldPlacement = pgTable(
  "form_field_placement",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    sectionId: text("section_id")
      .notNull()
      .references(() => formSection.id, { onDelete: "cascade" }),
    fieldId: text("field_id")
      .notNull()
      .references(() => metaField.id, { onDelete: "cascade" }),
    columnIndex: integer("column_index").notNull().default(0),
    ordinal: integer("ordinal").notNull().default(0),
    required: boolean("required"),
    readOnly: boolean("read_only"),
    hidden: boolean("hidden"),
    label: text("label"),
    placeholder: text("placeholder"),
    helpText: text("help_text"),
    conditions: jsonb("conditions"),
    createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
  },
  (t) => [index("ffp_section_idx").on(t.sectionId)],
);
