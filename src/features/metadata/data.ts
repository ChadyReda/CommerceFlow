import "server-only";
import { asc, or, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { metaTable, metaRelationship, metaField } from "@/db/schema";
import type { FieldDefinition, TableDefinition } from "./registry/types";

export type MetaTableRow = typeof metaTable.$inferSelect;
export type MetaRelationshipRow = typeof metaRelationship.$inferSelect;

/** All dynamic tables. */
export async function listMetaTables() {
  return db
    .select()
    .from(metaTable)
    .orderBy(asc(metaTable.name));
}

/** Relationships for a given table (as source or target). */
export async function getTableRelationships(tableId: string) {
  return db
    .select()
    .from(metaRelationship)
    .where(
      or(
        eq(metaRelationship.sourceTableId, tableId),
        eq(metaRelationship.targetTableId, tableId),
      ),
    );
}

/** Get a table with its fields. */
export async function getTableWithFields(
  id: string,
): Promise<TableDefinition | null> {
  const table = await db.query.metaTable.findFirst({
    where: eq(metaTable.id, id),
    with: {
      fields: {
        orderBy: (fields, { asc }) => [asc(fields.ordinal)],
      },
    },
  });
  if (!table) return null;

  return {
    id: table.id,
    name: table.name,
    slug: table.slug,
    pluralName: table.pluralName,
    description: table.description,
    isSystem: table.isSystem,
    fields: table.fields.map((f) => ({
      id: f.id,
      tableId: f.tableId,
      name: f.name,
      slug: f.slug,
      fieldType: f.fieldType as FieldDefinition["fieldType"],
      required: f.required,
      unique: f.unique,
      defaultValue: f.defaultValue,
      options: f.options as FieldDefinition["options"],
      config: f.config as FieldDefinition["config"],
      placeholder: f.placeholder,
      helpText: f.helpText,
      ordinal: f.ordinal,
      isSystem: f.isSystem,
    })),
  };
}

export interface AppTableEntry {
  id: string;
  name: string;
  slug: string;
  source: "schema" | "dynamic";
  fieldCount: number;
}

export async function listAllTables(): Promise<AppTableEntry[]> {
  const [schemaTables, dynamicTables] = await Promise.all([
    db.execute<{ table_name: string }>(
      sql`SELECT table_name
          FROM information_schema.tables
          WHERE table_schema = 'public'
            AND table_type = 'BASE TABLE'
            AND table_name NOT IN (
              'account', 'session', 'verification_token',
              '_drizzle_migrations', '__drizzle_migrations',
              'drizzle_migrations'
            )
          ORDER BY table_name`,
    ),
    db
      .select({
        id: metaTable.id,
        name: metaTable.name,
        slug: metaTable.slug,
        fieldCount: sql<number>`(
          SELECT count(*) FROM ${metaField} WHERE ${metaField.tableId} = ${metaTable.id}
        )`,
      })
      .from(metaTable)
      .orderBy(asc(metaTable.name)),
  ]);

  const builtIn: AppTableEntry[] = schemaTables.rows.map((r) => ({
    id: `schema:${r.table_name}`,
    name: r.table_name.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
    slug: r.table_name,
    source: "schema" as const,
    fieldCount: 0,
  }));

  const dynamic: AppTableEntry[] = dynamicTables.map((t) => ({
    id: t.id,
    name: t.name,
    slug: t.slug,
    source: "dynamic" as const,
    fieldCount: t.fieldCount,
  }));

  return [...builtIn, ...dynamic];
}
