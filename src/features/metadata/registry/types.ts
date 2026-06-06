export type FieldType =
  | "text"
  | "number"
  | "date"
  | "boolean"
  | "select"
  | "multiSelect"
  | "currency"
  | "image"
  | "richText"
  | "json";

export interface SelectOption {
  label: string;
  value: string;
}

export interface FieldConfig {
  maxLength?: number;
  minLength?: number;
  regex?: string;
  min?: number;
  max?: number;
  precision?: number;
  currencyCode?: string;
  allowedTypes?: string[];
  maxSize?: number;
}

export interface FieldDefinition {
  id: string;
  tableId: string;
  name: string;
  slug: string;
  fieldType: FieldType;
  required: boolean;
  unique: boolean;
  defaultValue: string | null;
  options: SelectOption[] | null;
  config: FieldConfig | null;
  placeholder: string | null;
  helpText: string | null;
  ordinal: number;
  isSystem: boolean;
}

export interface TableDefinition {
  id: string;
  name: string;
  slug: string;
  pluralName: string | null;
  description: string | null;
  isSystem: boolean;
  fields: FieldDefinition[];
}

export interface RelationshipDefinition {
  id: string;
  sourceTableId: string;
  targetTableId: string;
  sourceFieldId: string | null;
  targetFieldId: string | null;
  junctionTableId: string | null;
  type: "oneToOne" | "oneToMany" | "manyToMany";
  name: string;
  slug: string;
  isSystem: boolean;
}

/** Field type metadata for rendering and validation. */
export const FIELD_TYPE_META: Record<
  FieldType,
  { label: string; icon: string; hasOptions: boolean; hasConfig: boolean }
> = {
  text: {
    label: "Text",
    icon: "Type",
    hasOptions: false,
    hasConfig: true,
  },
  number: {
    label: "Number",
    icon: "Hash",
    hasOptions: false,
    hasConfig: true,
  },
  date: {
    label: "Date",
    icon: "Calendar",
    hasOptions: false,
    hasConfig: false,
  },
  boolean: {
    label: "Boolean",
    icon: "ToggleLeft",
    hasOptions: false,
    hasConfig: false,
  },
  select: {
    label: "Select",
    icon: "ChevronDown",
    hasOptions: true,
    hasConfig: false,
  },
  multiSelect: {
    label: "Multi Select",
    icon: "List",
    hasOptions: true,
    hasConfig: false,
  },
  currency: {
    label: "Currency",
    icon: "DollarSign",
    hasOptions: false,
    hasConfig: true,
  },
  image: {
    label: "Image",
    icon: "Image",
    hasOptions: false,
    hasConfig: true,
  },
  richText: {
    label: "Rich Text",
    icon: "FileText",
    hasOptions: false,
    hasConfig: false,
  },
  json: {
    label: "JSON",
    icon: "Braces",
    hasOptions: false,
    hasConfig: false,
  },
};

export type RecordData = Record<string, unknown>;
