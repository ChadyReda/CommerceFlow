"use client";

import { useState } from "react";
import { Plus, Trash2, MoveUp, MoveDown } from "lucide-react";
import { renameForm, deleteForm } from "../actions";
import type { FormDefinition, FieldMeta } from "../types";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FIELD_TYPE_META } from "@/features/metadata/registry/types";
import { TabEditor } from "./tab-editor";
import { SectionEditor } from "./section-editor";
import { FieldPalette } from "./field-palette";
import { PlacementPropertyPanel } from "./placement-property-panel";

interface FormDesignerProps {
  formDef: FormDefinition;
  availableFields: FieldMeta[];
}

export function FormDesigner({
  formDef,
  availableFields,
}: FormDesignerProps) {
  const [selectedFieldId, setSelectedFieldId] = useState<string | null>(null);

  const placedFieldIds = formDef.tabs
    .flatMap((t) => t.sections)
    .flatMap((s) => s.fields)
    .map((f) => f.fieldId);

  const paletteFields = availableFields.filter(
    (f) => !placedFieldIds.includes(f.id),
  );

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
      <div className="lg:col-span-3 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold">Form Designer</h2>
            <p className="text-sm text-muted-foreground">
              Table: {formDef.tableName ?? formDef.tableId}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <TabEditor formId={formDef.id} tabs={formDef.tabs} />
          </div>
        </div>

        <Tabs defaultValue={formDef.tabs[0]?.id}>
          <TabsList className="w-full justify-start">
            {formDef.tabs.map((tab) => (
              <TabsTrigger key={tab.id} value={tab.id}>
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>

          {formDef.tabs.map((tab) => (
            <TabsContent key={tab.id} value={tab.id} className="space-y-4">
              {tab.sections.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No sections. Add one to start placing fields.
                </p>
              ) : (
                tab.sections.map((section) => (
                  <Card key={section.id}>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">
                        {section.label ?? "Untitled Section"}
                        <span className="ml-2 text-xs text-muted-foreground font-normal">
                          {section.columns}{" "}
                          {section.columns === 1 ? "column" : "columns"}
                        </span>
                      </CardTitle>
                      <div className="flex items-center gap-1">
                        <SectionEditor
                          section={section}
                          tabId={tab.id}
                          formId={formDef.id}
                        />
                      </div>
                    </CardHeader>
                    <CardContent>
                      {section.fields.length === 0 ? (
                        <p className="text-sm text-muted-foreground py-2">
                          No fields placed yet.
                        </p>
                      ) : (
                        <div
                          className="grid gap-3"
                          style={{
                            gridTemplateColumns: `repeat(${Math.min(section.columns, 4)}, 1fr)`,
                          }}
                        >
                          {section.fields.map((fp) => {
                            const meta = fp.field;
                            const typeLabel =
                              FIELD_TYPE_META[meta.fieldType as keyof typeof FIELD_TYPE_META]
                                ?.label ?? meta.fieldType;

                            return (
                              <Card
                                key={fp.id}
                                className={`cursor-pointer transition-colors hover:border-primary/50 ${
                                  selectedFieldId === fp.id
                                    ? "border-primary ring-1 ring-primary"
                                    : ""
                                }`}
                                onClick={() =>
                                  setSelectedFieldId(
                                    selectedFieldId === fp.id
                                      ? null
                                      : fp.id,
                                  )
                                }
                              >
                                <CardContent className="p-3">
                                  <div className="flex items-center justify-between">
                                    <div className="min-w-0">
                                      <p className="text-sm font-medium truncate">
                                        {fp.label ?? meta.name}
                                      </p>
                                      <p className="font-mono text-xs text-muted-foreground truncate">
                                        {typeLabel}
                                      </p>
                                    </div>
                                    <div className="flex items-center gap-0.5 shrink-0">
                                      {fp.required ? (
                                        <Badge
                                          variant="secondary"
                                          className="h-4 px-1 text-[10px]"
                                        >
                                          req
                                        </Badge>
                                      ) : null}
                                      {fp.readOnly ? (
                                        <Badge
                                          variant="outline"
                                          className="h-4 px-1 text-[10px]"
                                        >
                                          ro
                                        </Badge>
                                      ) : null}
                                      {fp.hidden ? (
                                        <Badge
                                          variant="outline"
                                          className="h-4 px-1 text-[10px] text-muted-foreground"
                                        >
                                          hid
                                        </Badge>
                                      ) : null}
                                    </div>
                                  </div>
                                </CardContent>
                              </Card>
                            );
                          })}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))
              )}
            </TabsContent>
          ))}
        </Tabs>
      </div>

      <div className="space-y-6">
        <FieldPalette
          fields={paletteFields}
          sections={formDef.tabs.flatMap((t) => t.sections)}
        />

        {selectedFieldId ? (
          <PlacementPropertyPanel
            formDef={formDef}
            placementId={selectedFieldId}
            onClose={() => setSelectedFieldId(null)}
          />
        ) : null}
      </div>
    </div>
  );
}
