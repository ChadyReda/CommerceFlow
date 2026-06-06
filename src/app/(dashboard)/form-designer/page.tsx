import Link from "next/link";
import { LayoutTemplate } from "lucide-react";
import { requirePermission, can } from "@/features/permissions/lib/guard";
import { listForms } from "@/features/form-designer/data";
import { listMetaTables } from "@/features/metadata/data";
import { CreateFormButton } from "@/features/form-designer/components/create-form-button";
import { DeleteFormButton } from "@/features/form-designer/components/delete-form-button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";

export default async function FormDesignerPage() {
  await requirePermission("permission:read");
  const [canCreate, canDelete, tables] = await Promise.all([
    can("permission:create"),
    can("permission:delete"),
    listMetaTables(),
  ]);
  const forms = await listForms();

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <LayoutTemplate className="size-5 text-muted-foreground" />
            <h1 className="text-2xl font-semibold tracking-tight">
              Form Designer
            </h1>
          </div>
          <p className="text-sm text-muted-foreground">
            Design ServiceNow-style dynamic forms with tabs, sections, columns,
            and field-level properties. Each form is attached to a metadata
            table.
          </p>
        </div>
        {canCreate ? (
          <CreateFormButton
            tables={tables.map((t) => ({ id: t.id, name: t.name }))}
          />
        ) : null}
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Form</TableHead>
              <TableHead>Table</TableHead>
              <TableHead>Slug</TableHead>
              <TableHead className="w-24" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {forms.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={4}
                  className="text-center text-muted-foreground"
                >
                  No forms yet. Create one to design a dynamic form layout.
                </TableCell>
              </TableRow>
            ) : (
              forms.map((f) => (
                <TableRow key={f.id}>
                  <TableCell className="font-medium">{f.name}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {f.tableName ?? f.tableId}
                  </TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground">
                    {f.slug}
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-1">
                      <Button asChild variant="outline" size="sm">
                        <Link href={`/form-designer/${f.id}`}>Design</Link>
                      </Button>
                      {canDelete ? (
                        <DeleteFormButton id={f.id} />
                      ) : null}
                    </div>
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
