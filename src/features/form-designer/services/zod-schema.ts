import { z } from "zod";
import type { FieldMeta } from "../types";

function buildStringSchema(isRequired: boolean, name: string) {
  const s = z.string();
  if (isRequired) return s.min(1, `${name} is required`);
  return s.optional().or(z.literal(""));
}

function buildNumberSchema(isRequired: boolean, name: string, minValue?: number) {
  let s: z.ZodTypeAny = z.coerce.number({
    invalid_type_error: `${name} must be a number`,
  });
  if (minValue !== undefined) {
    s = (s as z.ZodNumber).min(minValue, `${name} must be positive`);
  }
  if (!isRequired) s = s.optional();
  return s;
}

export function buildZodSchema(
  fields: { field: FieldMeta; required: boolean | null }[],
): z.ZodObject<Record<string, z.ZodTypeAny>> {
  const shape: Record<string, z.ZodTypeAny> = {};

  for (const { field, required } of fields) {
    const isRequired = required ?? field.required;

    let schema: z.ZodTypeAny;

    switch (field.fieldType) {
      case "text":
      case "richText":
      case "image":
        schema = buildStringSchema(isRequired, field.name);
        break;

      case "number":
        schema = buildNumberSchema(isRequired, field.name);
        break;

      case "currency":
        schema = buildNumberSchema(isRequired, field.name, 0);
        break;

      case "date":
        schema = buildStringSchema(isRequired, field.name);
        break;

      case "boolean":
        schema = z.boolean().optional().default(false);
        break;

      case "select":
        schema = buildStringSchema(isRequired, field.name);
        break;

      case "multiSelect":
        schema = z.array(z.string());
        if (!isRequired) schema = schema.optional();
        break;

      case "json":
        schema = z.record(z.unknown());
        if (!isRequired) schema = schema.optional();
        break;

      default:
        schema = z.string().optional();
    }

    shape[field.slug] = schema;
  }

  return z.object(shape);
}

export type FormValues = z.infer<ReturnType<typeof buildZodSchema>>;
