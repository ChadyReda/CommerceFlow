import Link from "next/link";
import { requirePermission, can } from "@/features/permissions/lib/guard";
import { listUsers } from "@/features/users/data";
import { CreateUserForm } from "@/features/users/components/create-user-form";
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

export default async function UsersPage() {
  await requirePermission("user:read");
  const [canCreate, canUpdate] = await Promise.all([
    can("user:create"),
    can("user:update"),
  ]);
  const users = await listUsers();

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Users</h1>
          <p className="text-sm text-muted-foreground">
            Accounts, their roles and access status.
          </p>
        </div>
        {canCreate ? <CreateUserForm /> : null}
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>User</TableHead>
              <TableHead>Roles</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-24" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.map((u) => (
              <TableRow key={u.id}>
                <TableCell>
                  <div className="font-medium">{u.name ?? "—"}</div>
                  <div className="text-xs text-muted-foreground">{u.email}</div>
                </TableCell>
                <TableCell>
                  <div className="flex flex-wrap gap-1">
                    {u.roleSlugs.length ? (
                      u.roleSlugs.map((s) => (
                        <Badge key={s} variant="secondary">
                          {s}
                        </Badge>
                      ))
                    ) : (
                      <span className="text-xs text-muted-foreground">
                        none
                      </span>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  <Badge
                    variant={
                      u.status === "active"
                        ? "default"
                        : u.status === "suspended"
                          ? "destructive"
                          : "outline"
                    }
                  >
                    {u.status}
                  </Badge>
                </TableCell>
                <TableCell>
                  {canUpdate ? (
                    <Button asChild variant="outline" size="sm">
                      <Link href={`/users/${u.id}`}>Manage</Link>
                    </Button>
                  ) : null}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
