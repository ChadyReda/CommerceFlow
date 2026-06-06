import { requirePermission, can } from "@/features/permissions/lib/guard";
import { listCollections } from "@/features/collections/data";
import { CreateCollectionForm } from "@/features/collections/components/create-collection-form";
import { DeleteCollectionButton } from "@/features/collections/components/delete-collection-button";
import { EditCollectionButton } from "@/features/collections/components/edit-collection-button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Tags } from "lucide-react";

export default async function CollectionsPage() {
  await requirePermission("product:read");
  const [canCreate, canUpdate, canDelete, collections] = await Promise.all([
    can("product:create"),
    can("product:update"),
    can("product:delete"),
    listCollections(),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Tags className="size-5 text-muted-foreground" />
            <h1 className="text-2xl font-semibold tracking-tight">
              Collections
            </h1>
          </div>
          <p className="text-sm text-muted-foreground">
            Group products into curated collections like &quot;Summer Sale&quot;
            or &quot;Featured&quot;. Products can belong to multiple collections.
          </p>
        </div>
        {canCreate ? <CreateCollectionForm /> : null}
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Collection</TableHead>
              <TableHead>Products</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-16" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {collections.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={4}
                  className="text-center text-muted-foreground"
                >
                  No collections yet. Create one to group products.
                </TableCell>
              </TableRow>
            ) : (
              collections.map((c) => (
                <TableRow key={c.id}>
                  <TableCell className="font-medium">
                    <div className="flex items-center gap-2">
                      {c.name}
                      <EditCollectionButton
                        id={c.id}
                        name={c.name}
                        description={c.description}
                        isActive={c.isActive}
                      />
                    </div>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {c.productCount} product{c.productCount !== 1 ? "s" : ""}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={c.isActive ? "default" : "secondary"}
                      className="text-[10px]"
                    >
                      {c.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {canDelete ? (
                      <DeleteCollectionButton id={c.id} />
                    ) : null}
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
