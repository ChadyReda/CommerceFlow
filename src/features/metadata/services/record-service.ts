import "server-only";
import { eq, desc, asc, sql } from "drizzle-orm";
import { db } from "@/db";
import { metaRecord } from "@/db/schema";
import type { RecordData } from "../registry/types";

export interface RecordRow {
  id: string;
  tableId: string;
  data: RecordData;
  createdBy: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface RecordActionResult {
  ok: boolean;
  error?: string;
  id?: string;
}

function toRecordRow(row: typeof metaRecord.$inferSelect): RecordRow {
  return {
    id: row.id,
    tableId: row.tableId,
    data: row.data as RecordData,
    createdBy: row.createdBy,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

/** List all records for a dynamic table. */
export async function listRecords(
  tableId: string,
  orderBy?: string,
  orderDir?: "asc" | "desc",
): Promise<RecordRow[]> {
  const order = orderDir === "asc" ? asc : desc;
  const column = orderBy
    ? sql`meta_record.data->>${orderBy}`
    : metaRecord.createdAt;

  const rows = await db
    .select()
    .from(metaRecord)
    .where(eq(metaRecord.tableId, tableId))
    .orderBy(order(column));

  return rows.map(toRecordRow);
}

/** Get a single record by ID. */
export async function getRecord(id: string): Promise<RecordRow | null> {
  const record = await db.query.metaRecord.findFirst({
    where: eq(metaRecord.id, id),
  });
  return record ? toRecordRow(record) : null;
}

/** Create a record in a dynamic table. */
export async function createRecord(
  tableId: string,
  data: RecordData,
  userId: string,
): Promise<RecordActionResult> {
  const [created] = await db
    .insert(metaRecord)
    .values({
      tableId,
      data,
      createdBy: userId,
    })
    .returning({ id: metaRecord.id });

  return { ok: true, id: created.id };
}

/** Update a record's data (merges with existing). */
export async function updateRecord(
  recordId: string,
  data: RecordData,
): Promise<RecordActionResult> {
  const record = await db.query.metaRecord.findFirst({
    where: eq(metaRecord.id, recordId),
  });
  if (!record) return { ok: false, error: "Record not found" };

  await db
    .update(metaRecord)
    .set({
      data: { ...(record.data as Record<string, unknown>), ...data },
    })
    .where(eq(metaRecord.id, recordId));

  return { ok: true };
}

/** Delete a record. */
export async function deleteRecord(recordId: string): Promise<RecordActionResult> {
  await db.delete(metaRecord).where(eq(metaRecord.id, recordId));
  return { ok: true };
}
