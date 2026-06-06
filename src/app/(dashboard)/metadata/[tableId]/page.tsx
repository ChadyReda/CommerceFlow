import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpDown, Code, Link2 } from "lucide-react";
import { requirePermission } from "@/features/permissions/lib/guard";
import { getTableWithFields } from "@/features/metadata/data";
import { generateSchema } from "@/features/metadata/services/schema-generator";
import { CreateFieldForm } from "@/features/metadata/components/create-field-form";
import { DeleteFieldButton } from "@/features/metadata/components/delete-field-button";
import { DeleteTableButton } from "@/features/metadata/components/delete-table-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { FIELD_TYPE_META } from "@/features/metadata/registry/types";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";

export default async function TableDetailPage({
  params,
}: {
  params: Promise<{ tableId: string }>;
}) {
  await requirePermission("permission:read");
  const { tableId } = await params;

  const tableDef = await getTableWithFields(tableId);
  if (!tableDef) notFound();

  const schema = await generateSchema(tableId);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Button asChild variant="ghost" size="icon">
            <Link href="/metadata">
              <ArrowLeft className="size-4" />
            </Link>
          </Button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-semibold tracking-tight">
                {tableDef.name}
              </h1>
              <Badge variant={tableDef.isSystem ? "secondary" : "outline"}>
                {tableDef.isSystem ? "System" : "Custom"}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground">
              {tableDef.description ?? tableDef.slug}
            </p>
          </div>
        </div>
        {!tableDef.isSystem ? <DeleteTableButton id={tableId} /> : null}
      </div>

      <Tabs defaultValue="fields">
        <TabsList>
          <TabsTrigger value="fields">
            <ArrowUpDown className="size-3" /> Fields
          </TabsTrigger>
          <TabsTrigger value="relationships">
            <Link2 className="size-3" /> Relationships
          </TabsTrigger>
          <TabsTrigger value="schema">
            <Code className="size-3" /> Generated Schema
          </TabsTrigger>
        </TabsList>

        <TabsContent value="fields" className="space-y-4">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <p className="text-sm text-muted-foreground">
              {tableDef.fields.length} field
              {tableDef.fields.length !== 1 ? "s" : ""} defined
            </p>
            <CreateFieldForm tableId={tableId} />
          </div>

          <div className="overflow-x-auto rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>#</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Slug</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Required</TableHead>
                  <TableHead>Unique</TableHead>
                  <TableHead />
                </TableRow>
              </TableHeader>
              <TableBody>
                {tableDef.fields.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={7}
                      className="text-center text-muted-foreground"
                    >
                      No fields yet. Add a field to define this table&apos;s
                      structure.
                    </TableCell>
                  </TableRow>
                ) : (
                  tableDef.fields.map((f) => {
                    const typeMeta = FIELD_TYPE_META[f.fieldType];
                    return (
                      <TableRow key={f.id}>
                        <TableCell className="text-xs text-muted-foreground">
                          {f.ordinal}
                        </TableCell>
                        <TableCell className="font-medium">{f.name}</TableCell>
                        <TableCell className="font-mono text-xs text-muted-foreground">
                          {f.slug}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="font-mono text-xs">
                            {typeMeta?.label ?? f.fieldType}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {f.required ? (
                            <span className="text-xs text-green-600">Yes</span>
                          ) : (
                            <span className="text-xs text-muted-foreground">
                              No
                            </span>
                          )}
                        </TableCell>
                        <TableCell>
                          {f.unique ? (
                            <span className="text-xs text-green-600">Yes</span>
                          ) : (
                            <span className="text-xs text-muted-foreground">
                              No
                            </span>
                          )}
                        </TableCell>
                        <TableCell>
                          {!f.isSystem ? (
                            <DeleteFieldButton id={f.id} />
                          ) : null}
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        <TabsContent value="relationships" className="space-y-4">
          <RelationshipSection tableId={tableId} />
        </TabsContent>

        <TabsContent value="schema" className="space-y-4">
          {schema ? (
            <div className="space-y-6">
              <div className="rounded-lg border bg-muted/30 p-4">
                <h3 className="mb-2 text-sm font-medium">
                  TypeScript Interface
                </h3>
                <pre className="overflow-x-auto text-xs leading-relaxed">
                  <code>{schema.tsInterface}</code>
                </pre>
              </div>
              <div className="rounded-lg border bg-muted/30 p-4">
                <h3 className="mb-2 text-sm font-medium">
                  Drizzle Column Definitions
                </h3>
                <pre className="overflow-x-auto text-xs leading-relaxed">
                  <code>{schema.drizzleColumns}</code>
                </pre>
              </div>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              No schema available.
            </p>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

import { listMetaTables, getTableRelationships } from "@/features/metadata/data";
import { CreateRelationshipForm } from "@/features/metadata/components/create-relationship-form";
import { DeleteRelationshipButton } from "@/features/metadata/components/delete-relationship-button";

async function RelationshipSection({ tableId }: { tableId: string }) {
  const [allTables, relationships] = await Promise.all([
    listMetaTables(),
    getTableRelationships(tableId),
  ]);

  return (
    <>
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <p className="text-sm text-muted-foreground">
          {relationships.length} relationship
          {relationships.length !== 1 ? "s" : ""}
        </p>
        <CreateRelationshipForm
          sourceTableId={tableId}
          tables={allTables.map((t) => ({ id: t.id, name: t.name }))}
        />
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Source</TableHead>
              <TableHead>Target</TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {relationships.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={5}
                  className="text-center text-muted-foreground"
                >
                  No relationships yet.
                </TableCell>
              </TableRow>
            ) : (
              relationships.map((r) => {
                const sourceName =
                  allTables.find((t) => t.id === r.sourceTableId)?.name ?? "—";
                const targetName =
                  allTables.find((t) => t.id === r.targetTableId)?.name ?? "—";
                return (
                  <TableRow key={r.id}>
                    <TableCell className="font-medium">{r.name}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="font-mono text-xs">
                        {r.type === "oneToOne"
                          ? "1:1"
                          : r.type === "oneToMany"
                            ? "1:N"
                            : "N:N"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm">{sourceName}</TableCell>
                    <TableCell className="text-sm">{targetName}</TableCell>
                    <TableCell>
                      {!r.isSystem ? (
                        <DeleteRelationshipButton id={r.id} />
                      ) : null}
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>
    </>
  );
}
