"use client";

import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { buildZodSchema } from "../services/zod-schema";
import type { FormDefinition, FormFieldDefinition } from "../types";
import { evaluateConditions } from "@/features/condition-builder/evaluate";
import { FIELD_TYPE_META, type FieldType } from "@/features/metadata/registry/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

interface DynamicFormProps {
  formDef: FormDefinition;
  defaultValues?: Record<string, unknown>;
  onSubmit: (values: Record<string, unknown>) => Promise<void>;
  submitLabel?: string;
}

export function DynamicForm({
  formDef,
  defaultValues,
  onSubmit,
  submitLabel = "Save",
}: DynamicFormProps) {
  const allFieldPlacements = formDef.tabs.flatMap((t) =>
    t.sections.flatMap((s) => s.fields),
  );

  const zodSchema = buildZodSchema(
    allFieldPlacements.map((fp) => ({
      field: fp.field,
      required: fp.required,
    })),
  );

  type SchemaType = z.infer<typeof zodSchema>;

  const form = useForm<SchemaType>({
    resolver: zodResolver(zodSchema),
    defaultValues: (defaultValues ?? {}) as SchemaType,
  });

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    control,
    setValue,
  } = form;

  const watchedValues = useWatch({ control }) as Record<string, unknown>;

  async function onValid(data: SchemaType) {
    await onSubmit(data as unknown as Record<string, unknown>);
  }

  function isFieldVisible(fp: FormFieldDefinition): boolean {
    if (fp.hidden) return false;
    if (!fp.conditions || fp.conditions.length === 0) return true;
    return evaluateConditions(fp.conditions, watchedValues);
  }

  function getFieldProps(fp: FormFieldDefinition) {
    const visible = isFieldVisible(fp);
    const isReadOnly = fp.readOnly ?? false;
    return { visible, readOnly: isReadOnly };
  }

  function renderField(fp: FormFieldDefinition) {
    const { visible, readOnly } = getFieldProps(fp);
    if (!visible) return null;

    const { field, label, placeholder, helpText } = fp;
    const isRequired = fp.required ?? field.required;
    const fieldLabel = label ?? field.name;
    const fieldPlaceholder = placeholder ?? field.placeholder ?? "";
    const fieldSlug = field.slug;
    const err = errors[fieldSlug];

    const baseInput =
      "flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50";

    switch (field.fieldType) {
      case "boolean": {
        const checked = (watchedValues[fieldSlug] as boolean) ?? false;
        return (
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <Checkbox
              checked={checked}
              onCheckedChange={(v) => setValue(fieldSlug, !!v)}
              disabled={readOnly}
            />
            {fieldLabel}
          </label>
        );
      }

      case "select": {
        const options = (Array.isArray(field.options) ? field.options : []) as {
          label: string;
          value: string;
        }[];
        return (
          <select
            {...register(fieldSlug)}
            disabled={readOnly}
            className={baseInput}
          >
            <option value="">Select\u2026</option>
            {options.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        );
      }

      case "multiSelect": {
        const options = (Array.isArray(field.options) ? field.options : []) as {
          label: string;
          value: string;
        }[];
        const selected: string[] = (watchedValues[fieldSlug] as string[]) ?? [];
        return (
          <div className="space-y-1">
            {options.map((o) => (
              <label
                key={o.value}
                className="flex items-center gap-2 text-sm cursor-pointer"
              >
                <Checkbox
                  checked={selected.includes(o.value)}
                  onCheckedChange={(v) => {
                    const next = v
                      ? [...selected, o.value]
                      : selected.filter((s) => s !== o.value);
                    setValue(fieldSlug, next);
                  }}
                  disabled={readOnly}
                />
                {o.label}
              </label>
            ))}
          </div>
        );
      }

      case "number":
      case "currency":
        return (
          <input
            type="number"
            step={field.fieldType === "currency" ? "0.01" : "any"}
            {...register(fieldSlug, { valueAsNumber: true })}
            disabled={readOnly}
            placeholder={fieldPlaceholder}
            className={baseInput}
          />
        );

      case "date":
        return (
          <input
            type="date"
            {...register(fieldSlug)}
            disabled={readOnly}
            className={baseInput}
          />
        );

      case "richText":
        return (
          <textarea
            {...register(fieldSlug)}
            disabled={readOnly}
            placeholder={fieldPlaceholder}
            className="flex min-h-20 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
          />
        );

      case "image":
      case "json":
      case "text":
      default:
        return (
          <input
            type={field.fieldType === "image" ? "url" : "text"}
            {...register(fieldSlug)}
            disabled={readOnly}
            placeholder={fieldPlaceholder}
            className={baseInput}
          />
        );
    }
  }

  return (
    <form onSubmit={handleSubmit(onValid)} className="space-y-6">
      <Tabs defaultValue={formDef.tabs[0]?.id}>
        <TabsList>
          {formDef.tabs.map((tab) => (
            <TabsTrigger key={tab.id} value={tab.id}>
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>

        {formDef.tabs.map((tab) => (
          <TabsContent key={tab.id} value={tab.id} className="space-y-6">
            {tab.sections.map((section) => {
              const visibleFields = section.fields.filter(isFieldVisible);
              if (visibleFields.length === 0) return null;

              return (
                <div key={section.id} className="space-y-3">
                  {section.label ? (
                    <h3 className="text-sm font-medium text-muted-foreground">
                      {section.label}
                    </h3>
                  ) : null}
                  <div
                    className={cn(
                      "grid gap-4",
                      section.columns === 1 && "grid-cols-1",
                      section.columns === 2 && "grid-cols-1 sm:grid-cols-2",
                      section.columns === 3 &&
                        "grid-cols-1 sm:grid-cols-3",
                      section.columns >= 4 &&
                        "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4",
                    )}
                  >
                    {section.fields.map((fp) => {
                      const visible = isFieldVisible(fp);
                      if (!visible) return null;
                      const isRequired =
                        fp.required ?? fp.field.required;
                      const err = errors[fp.field.slug];
                      const fieldLabel = fp.label ?? fp.field.name;
                      return (
                        <div key={fp.id} className="space-y-1.5">
                          <label
                            htmlFor={fp.field.slug}
                            className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                          >
                            {fieldLabel}
                            {isRequired ? (
                              <span className="ml-0.5 text-destructive">
                                *
                              </span>
                            ) : null}
                          </label>
                          {renderField(fp)}
                          {err ? (
                            <p className="text-xs text-destructive">
                              {err.message as string}
                            </p>
                          ) : null}
                          {!err && fp.field.helpText ? (
                            <p className="text-xs text-muted-foreground">
                              {fp.field.helpText}
                            </p>
                          ) : null}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </TabsContent>
        ))}
      </Tabs>

      <div className="flex justify-end gap-2 border-t pt-4">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Saving\u2026" : submitLabel}
        </Button>
      </div>
    </form>
  );
}
