import Link from "next/link";
import { LayoutTemplate } from "lucide-react";
import { requirePermission, can } from "@/features/permissions/lib/guard";
import { listLayouts } from "@/features/product-layout/data";
import { DeleteLayoutButton } from "@/features/product-layout/components/delete-layout-button";
import { CreateLayoutForm } from "@/features/product-layout/components/create-layout-form";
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

export default async function ProductLayoutsPage() {
  await requirePermission("product:read");
  const [canCreate, canDelete] = await Promise.all([
    can("product:create"),
    can("product:delete"),
  ]);
  const layouts = await listLayouts();

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <LayoutTemplate className="size-5 text-muted-foreground" />
            <h1 className="text-2xl font-semibold tracking-tight">
              Product Layouts
            </h1>
          </div>
          <p className="text-sm text-muted-foreground">
            Design product page layouts with drag-and-drop blocks. Each product
            can use a different layout.
          </p>
        </div>
        {canCreate ? <CreateLayoutForm /> : null}
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Layout</TableHead>
              <TableHead>Default</TableHead>
              <TableHead className="w-28" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {layouts.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={4}
                  className="text-center text-muted-foreground"
                >
                  No layouts yet. Create one to design product pages.
                </TableCell>
              </TableRow>
            ) : (
              layouts.map((l) => (
                <TableRow key={l.id}>
                  <TableCell className="font-medium">{l.name}</TableCell>
                  <TableCell>
                    {l.isDefault ? (
                      <Badge variant="default" className="text-[10px]">
                        Default
                      </Badge>
                    ) : (
                      <span className="text-xs text-muted-foreground">&mdash;</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-1">
                      <Button asChild variant="outline" size="sm">
                        <Link href={`/product-layouts/${l.id}`}>Design</Link>
                      </Button>
                      {canDelete ? (
                        <DeleteLayoutButton id={l.id} />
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
