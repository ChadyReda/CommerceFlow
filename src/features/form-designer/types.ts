import type { FieldType } from "@/features/metadata/registry/types";

export interface FormConfigRow {
  id: string;
  tableId: string;
  name: string;
  slug: string;
  tableName?: string;
}

export interface FormTabRow {
  id: string;
  formId: string;
  label: string;
  ordinal: number;
}

export interface FormSectionRow {
  id: string;
  tabId: string;
  label: string | null;
  columns: number;
  ordinal: number;
}

export interface FormFieldPlacementRow {
  id: string;
  sectionId: string;
  fieldId: string;
  columnIndex: number;
  ordinal: number;
  required: boolean | null;
  readOnly: boolean | null;
  hidden: boolean | null;
  label: string | null;
  placeholder: string | null;
  helpText: string | null;
  conditions: ConditionGroup[] | null;
}

import type { ConditionGroup } from "@/features/condition-builder/types";

export interface FieldMeta {
  id: string;
  name: string;
  slug: string;
  fieldType: FieldType;
  required: boolean;
  options: unknown;
  placeholder: string | null;
  helpText: string | null;
}

export interface FormFieldDefinition extends FormFieldPlacementRow {
  field: FieldMeta;
}

export interface FormSectionDefinition extends FormSectionRow {
  fields: FormFieldDefinition[];
}

export interface FormTabDefinition extends FormTabRow {
  sections: FormSectionDefinition[];
}

export interface FormDefinition extends FormConfigRow {
  tabs: FormTabDefinition[];
}
