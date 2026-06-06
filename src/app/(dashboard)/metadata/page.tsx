import Link from "next/link";
import { Database, Layers } from "lucide-react";
import { requirePermission } from "@/features/permissions/lib/guard";
import { listAllTables } from "@/features/metadata/data";
import { CreateTableForm } from "@/features/metadata/components/create-table-form";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default async function MetadataPage() {
  await requirePermission("permission:read");
  const tables = await listAllTables();

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Database className="size-5 text-muted-foreground" />
            <h1 className="text-2xl font-semibold tracking-tight">
              Table Registry
            </h1>
          </div>
          <p className="text-sm text-muted-foreground">
            All application tables — built-in schema tables and your custom
            dynamic tables.
          </p>
        </div>
        <CreateTableForm />
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Table</TableHead>
              <TableHead>Slug</TableHead>
              <TableHead>Fields</TableHead>
              <TableHead>Type</TableHead>
              <TableHead className="w-24" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {tables.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={5}
                  className="text-center text-muted-foreground"
                >
                  No tables found.
                </TableCell>
              </TableRow>
            ) : (
              tables.map((t) => (
                <TableRow key={t.id}>
                  <TableCell className="font-medium">{t.name}</TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground">
                    {t.slug}
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-muted-foreground">
                      {t.source === "dynamic" ? t.fieldCount : "—"}
                    </span>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={t.source === "dynamic" ? "outline" : "secondary"}
                    >
                      {t.source === "dynamic" ? "Custom" : "Schema"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {t.source === "dynamic" ? (
                      <Button asChild variant="outline" size="sm">
                        <Link href={`/metadata/${t.id}`}>
                          <Layers className="size-3" /> Manage
                        </Link>
                      </Button>
                    ) : (
                      <span className="text-xs text-muted-foreground">
                        Built-in
                      </span>
                    )}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
