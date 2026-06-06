import "server-only";
import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { metaTable, metaField, metaRelationship } from "@/db/schema";
import { FIELD_TYPE_META } from "../registry/types";
import type { FieldType } from "../registry/types";

export interface GeneratedField {
  slug: string;
  name: string;
  type: string;
  tsType: string;
  required: boolean;
  unique: boolean;
  isSystem: boolean;
}

export interface GeneratedRelationship {
  slug: string;
  name: string;
  targetTable: string;
  type: string;
  tsType: string;
}

export interface GeneratedSchema {
  tableSlug: string;
  tableName: string;
  tablePlural: string | null;
  fields: GeneratedField[];
  relationships: GeneratedRelationship[];
  /** TypeScript interface definition as a string. */
  tsInterface: string;
  /** Drizzle-like column definitions (for documentation / code-gen). */
  drizzleColumns: string;
}

const FIELD_TO_TS: Record<FieldType, string> = {
  text: "string",
  number: "number",
  date: "string",
  boolean: "boolean",
  select: "string",
  multiSelect: "string[]",
  currency: "number",
  image: "string",
  richText: "string",
  json: "Record<string, unknown>",
};

const FIELD_TO_DRIZZLE: Record<FieldType, string> = {
  text: "text",
  number: "numeric",
  date: "timestamp",
  boolean: "boolean",
  select: "text",
  multiSelect: "jsonb",
  currency: "numeric",
  image: "text",
  richText: "text",
  json: "jsonb",
};

/** Generate a full schema definition for a dynamic table. */
export async function generateSchema(tableId: string): Promise<GeneratedSchema | null> {
  const table = await db.query.metaTable.findFirst({
    where: eq(metaTable.id, tableId),
    with: {
      fields: {
        orderBy: (fields, { asc }) => [asc(fields.ordinal)],
      },
    },
  });
  if (!table) return null;

  const relationships = await db
    .select()
    .from(metaRelationship)
    .where(eq(metaRelationship.sourceTableId, tableId));

  const fields: GeneratedField[] = table.fields.map((f) => ({
    slug: f.slug,
    name: f.name,
    type: f.fieldType,
    tsType: FIELD_TO_TS[f.fieldType as FieldType] ?? "unknown",
    required: f.required,
    unique: f.unique,
    isSystem: f.isSystem,
  }));

  const rels: GeneratedRelationship[] = relationships.map((r) => {
    const targetType = r.type === "oneToMany" ? `${r.slug}[]` : `${r.slug} | null`;
    return {
      slug: r.slug,
      name: r.name,
      targetTable: r.targetTableId,
      type: r.type,
      tsType: targetType,
    };
  });

  const tsInterface = generateTsInterface(table.slug, table.name, fields, rels);
  const drizzleColumns = generateDrizzleColumns(table.slug, fields);

  return {
    tableSlug: table.slug,
    tableName: table.name,
    tablePlural: table.pluralName,
    fields,
    relationships: rels,
    tsInterface,
    drizzleColumns,
  };
}

function generateTsInterface(
  slug: string,
  name: string,
  fields: GeneratedField[],
  relationships: GeneratedRelationship[],
): string {
  const lines: string[] = [];
  lines.push(`/** Auto-generated from "${name}" metadata table. */`);
  lines.push(`export interface ${pascalCase(slug)} {`);
  lines.push(`  id: string;`);
  lines.push(`  createdAt: string;`);
  lines.push(`  updatedAt: string;`);

  for (const f of fields) {
    const opt = f.required ? "" : " | null";
    const desc = f.unique ? " // unique" : "";
    lines.push(`  ${f.slug}: ${f.tsType}${opt};${desc}`);
  }

  for (const r of relationships) {
    lines.push(`  ${r.slug}: ${r.tsType};`);
  }

  lines.push("}");
  return lines.join("\n");
}

function generateDrizzleColumns(
  _slug: string,
  fields: GeneratedField[],
): string {
  const lines: string[] = [];
  lines.push("// Drizzle column definitions (reference)");
  lines.push("{");
  lines.push("  id: text('id').primaryKey(),");
  for (const f of fields) {
    const type = FIELD_TO_DRIZZLE[f.type as FieldType] ?? "text";
    const req = f.required ? ".notNull()" : "";
    const uniq = f.unique ? ".unique()" : "";
    lines.push(`  ${f.slug}: ${type}('${f.slug}')${req}${uniq},`);
  }
  lines.push("  createdAt: timestamp('created_at').notNull().defaultNow(),");
  lines.push("  updatedAt: timestamp('updated_at').notNull().defaultNow(),");
  lines.push("}");
  return lines.join("\n");
}

function pascalCase(value: string): string {
  return value
    .split(/[-_]/)
    .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
    .join("");
}
