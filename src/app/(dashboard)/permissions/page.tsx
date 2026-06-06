import { requirePermission, can } from "@/features/permissions/lib/guard";
import { listPermissionsByCategory } from "@/features/permissions/data";
import { CreatePermissionForm } from "@/features/permissions/components/create-permission-form";
import { DeletePermissionButton } from "@/features/permissions/components/delete-permission-button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

export default async function PermissionsPage() {
  await requirePermission("permission:read");
  const canCreate = await can("permission:create");
  const groups = await listPermissionsByCategory();

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Permissions</h1>
          <p className="text-sm text-muted-foreground">
            The dynamic permission catalog. Mint new ones as features ship.
          </p>
        </div>
        {canCreate ? <CreatePermissionForm /> : null}
      </div>

      {groups.map(({ category, items }) => (
        <div key={category} className="space-y-2">
          <h2 className="text-sm font-medium text-muted-foreground">
            {category}
          </h2>
          <div className="overflow-x-auto rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Permission</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Type</TableHead>
                  {canCreate ? <TableHead className="w-12" /> : null}
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell className="font-mono text-xs">{p.slug}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {p.description ?? "—"}
                    </TableCell>
                    <TableCell>
                      <Badge variant={p.isSystem ? "secondary" : "outline"}>
                        {p.isSystem ? "System" : "Custom"}
                      </Badge>
                    </TableCell>
                    {canCreate ? (
                      <TableCell>
                        {!p.isSystem ? (
                          <DeletePermissionButton id={p.id} />
                        ) : null}
                      </TableCell>
                    ) : null}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      ))}
    </div>
  );
}
