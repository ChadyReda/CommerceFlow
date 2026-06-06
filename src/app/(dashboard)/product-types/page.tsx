import Link from "next/link";
import { Tags } from "lucide-react";
import { requirePermission, can } from "@/features/permissions/lib/guard";
import { listProductTypes } from "@/features/product-types/data";
import { CreateTypeForm } from "@/features/product-types/components/create-type-form";
import { DeleteTypeButton } from "@/features/product-types/components/delete-type-button";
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

export default async function ProductTypesPage() {
  await requirePermission("product:read");
  const [canCreate, canDelete] = await Promise.all([
    can("product:create"),
    can("product:delete"),
  ]);
  const types = await listProductTypes();

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Tags className="size-5 text-muted-foreground" />
            <h1 className="text-2xl font-semibold tracking-tight">
              Product Types
            </h1>
          </div>
          <p className="text-sm text-muted-foreground">
            Define product types like Laptop, Phone, Book, or Car. Each type can
            have its own custom fields stored as JSONB.
          </p>
        </div>
        {canCreate ? <CreateTypeForm /> : null}
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Type</TableHead>
              <TableHead>Slug</TableHead>
              <TableHead>Fields</TableHead>
              <TableHead className="w-24" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {types.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={4}
                  className="text-center text-muted-foreground"
                >
                  No product types yet. Create one to define product variations.
                </TableCell>
              </TableRow>
            ) : (
              types.map((t) => (
                <TableRow key={t.id}>
                  <TableCell className="font-medium">{t.name}</TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground">
                    {t.slug}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    —
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-1">
                      <Button asChild variant="outline" size="sm">
                        <Link href={`/product-types/${t.id}`}>Manage</Link>
                      </Button>
                      {canDelete && !t.isSystem ? (
                        <DeleteTypeButton id={t.id} />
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
