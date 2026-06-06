import Link from "next/link";
import { requirePermission, can } from "@/features/permissions/lib/guard";
import { listRoles } from "@/features/roles/data";
import { CreateRoleForm } from "@/features/roles/components/create-role-form";
import { DeleteRoleButton } from "@/features/roles/components/delete-role-button";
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

export default async function RolesPage() {
  await requirePermission("role:read");
  const [canCreate, canUpdate, canDelete] = await Promise.all([
    can("role:create"),
    can("role:update"),
    can("role:delete"),
  ]);
  const roles = await listRoles();

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Roles</h1>
          <p className="text-sm text-muted-foreground">
            Bundles of permissions assigned to users and groups.
          </p>
        </div>
        {canCreate ? <CreateRoleForm /> : null}
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Role</TableHead>
              <TableHead>Priority</TableHead>
              <TableHead>Permissions</TableHead>
              <TableHead>Type</TableHead>
              <TableHead className="w-28" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {roles.map((r) => (
              <TableRow key={r.id}>
                <TableCell>
                  <div className="font-medium">{r.name}</div>
                  <div className="text-xs text-muted-foreground">
                    {r.description ?? r.slug}
                  </div>
                </TableCell>
                <TableCell>{r.priority}</TableCell>
                <TableCell>{r.permissionCount}</TableCell>
                <TableCell>
                  <Badge variant={r.isSystem ? "secondary" : "outline"}>
                    {r.isSystem ? "Built-in" : "Custom"}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="flex justify-end gap-1">
                    {canUpdate ? (
                      <Button asChild variant="outline" size="sm">
                        <Link href={`/roles/${r.id}`}>Edit</Link>
                      </Button>
                    ) : null}
                    {canDelete && !r.isSystem ? (
                      <DeleteRoleButton id={r.id} />
                    ) : null}
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
