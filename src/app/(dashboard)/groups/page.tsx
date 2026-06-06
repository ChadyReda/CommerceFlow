import Link from "next/link";
import { requirePermission, can } from "@/features/permissions/lib/guard";
import { listGroups } from "@/features/groups/data";
import { CreateGroupForm } from "@/features/groups/components/create-group-form";
import { DeleteGroupButton } from "@/features/groups/components/delete-group-button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";

export default async function GroupsPage() {
  await requirePermission("group:read");
  const [canCreate, canUpdate, canDelete] = await Promise.all([
    can("group:create"),
    can("group:update"),
    can("group:delete"),
  ]);
  const groups = await listGroups();

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Groups</h1>
          <p className="text-sm text-muted-foreground">
            Collections of users that inherit roles and permissions together.
          </p>
        </div>
        {canCreate ? <CreateGroupForm /> : null}
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Group</TableHead>
              <TableHead>Members</TableHead>
              <TableHead>Roles</TableHead>
              <TableHead className="w-28" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {groups.map((g) => (
              <TableRow key={g.id}>
                <TableCell>
                  <div className="font-medium">{g.name}</div>
                  <div className="text-xs text-muted-foreground">
                    {g.description ?? g.slug}
                  </div>
                </TableCell>
                <TableCell>{g.memberCount}</TableCell>
                <TableCell>{g.roleCount}</TableCell>
                <TableCell>
                  <div className="flex justify-end gap-1">
                    {canUpdate ? (
                      <Button asChild variant="outline" size="sm">
                        <Link href={`/groups/${g.id}`}>Manage</Link>
                      </Button>
                    ) : null}
                    {canDelete && !g.isSystem ? (
                      <DeleteGroupButton id={g.id} />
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
