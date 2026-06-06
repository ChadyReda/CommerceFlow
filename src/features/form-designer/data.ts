import "server-only";
import { asc, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import {
  formConfig,
  formTab,
  formSection,
  formFieldPlacement,
  metaField,
  metaTable,
} from "@/db/schema";
import type { ConditionGroup } from "@/features/condition-builder/types";
import type { FormDefinition, FormTabDefinition, FormSectionDefinition, FormFieldDefinition, FieldMeta } from "./types";

export async function listForms() {
  return db
    .select({
      id: formConfig.id,
      name: formConfig.name,
      slug: formConfig.slug,
      tableId: formConfig.tableId,
      tableName: metaTable.name,
    })
    .from(formConfig)
    .leftJoin(metaTable, eq(formConfig.tableId, metaTable.id))
    .orderBy(asc(formConfig.name));
}

export async function getForm(id: string): Promise<FormDefinition | null> {
  const config = await db.query.formConfig.findFirst({
    where: eq(formConfig.id, id),
    with: {
      table: true,
      tabs: {
        orderBy: (tabs, { asc }) => [asc(tabs.ordinal)],
        with: {
          sections: {
            orderBy: (sections, { asc }) => [asc(sections.ordinal)],
            with: {
              fieldPlacements: {
                orderBy: (placements, { asc }) => [
                  asc(placements.columnIndex),
                  asc(placements.ordinal),
                ],
                with: {
                  field: true,
                },
              },
            },
          },
        },
      },
    },
  });

  if (!config) return null;

  return {
    id: config.id,
    tableId: config.tableId,
    name: config.name,
    slug: config.slug,
    tableName: config.table?.name ?? undefined,
    tabs: config.tabs.map((tab) => ({
      id: tab.id,
      formId: tab.formId,
      label: tab.label,
      ordinal: tab.ordinal,
      sections: tab.sections.map((section) => ({
        id: section.id,
        tabId: section.tabId,
        label: section.label,
        columns: section.columns,
        ordinal: section.ordinal,
          fields: section.fieldPlacements.map((fp) => ({
          id: fp.id,
          sectionId: fp.sectionId,
          fieldId: fp.fieldId,
          columnIndex: fp.columnIndex,
          ordinal: fp.ordinal,
          required: fp.required,
          readOnly: fp.readOnly,
          hidden: fp.hidden,
          label: fp.label,
          placeholder: fp.placeholder,
          helpText: fp.helpText,
          conditions: fp.conditions as ConditionGroup[] | null,
          field: {
            id: fp.field.id,
            name: fp.field.name,
            slug: fp.field.slug,
            fieldType: fp.field.fieldType as FieldMeta["fieldType"],
            required: fp.field.required,
            options: fp.field.options,
            placeholder: fp.field.placeholder,
            helpText: fp.field.helpText,
          },
        })),
      })),
    })),
  };
}

export async function getAvailableFields(
  tableId: string,
  placedFieldIds: string[],
) {
  const condition =
    placedFieldIds.length > 0
      ? (fields: typeof metaField) =>
          inArray(metaField.id, placedFieldIds)
      : undefined;

  return db
    .select()
    .from(metaField)
    .where(
      placedFieldIds.length > 0
        ? undefined
        : eq(metaField.tableId, tableId),
    )
    .orderBy(asc(metaField.ordinal))
    .then((rows) => {
      let filtered = rows.filter((r) => r.tableId === tableId);
      if (placedFieldIds.length > 0) {
        filtered = filtered.filter(
          (r) => !placedFieldIds.includes(r.id),
        );
      }
      return filtered.map((f) => ({
        id: f.id,
        name: f.name,
        slug: f.slug,
        fieldType: f.fieldType as FieldMeta["fieldType"],
        required: f.required,
        options: f.options,
        placeholder: f.placeholder,
        helpText: f.helpText,
      }));
    });
}
