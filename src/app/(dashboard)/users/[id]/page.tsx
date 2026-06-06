import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requirePermission, can, getSessionUser } from "@/features/permissions/lib/guard";
import { loadUserAclState } from "@/features/permissions/lib/load";
import {
  getUser,
  getUserRoleIds,
  getUserGroupIds,
  getUserPermissionMap,
} from "@/features/users/data";
import {
  toggleUserRole,
  toggleUserGroup,
  setUserPermission,
} from "@/features/users/actions";
import { listRoles } from "@/features/roles/data";
import { listGroups } from "@/features/groups/data";
import { listPermissionsByCategory } from "@/features/permissions/data";
import { RoleToggleList } from "@/components/role-toggle-list";
import { GroupToggleList } from "@/components/group-toggle-list";
import { PermissionMatrix, type Effect } from "@/components/permission-matrix";
import { UserStatusActions } from "@/features/users/components/user-status-actions";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default async function UserDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requirePermission("user:read");
  const { id } = await params;

  const user = await getUser(id);
  if (!user) notFound();

  const actor = await getSessionUser();
  const [canUpdate, canDelete] = await Promise.all([
    can("user:update"),
    can("user:delete"),
  ]);

  const [
    roles,
    groups,
    categories,
    roleIds,
    groupIds,
    permMap,
    actorState,
  ] = await Promise.all([
    listRoles(),
    listGroups(),
    listPermissionsByCategory(),
    getUserRoleIds(id),
    getUserGroupIds(id),
    getUserPermissionMap(id),
    actor ? loadUserAclState(actor.id) : Promise.resolve(null),
  ]);

  // Determine which roles the actor is not allowed to assign (hierarchy).
  const isOwner = actorState?.roleSlugs.includes("owner") ?? false;
  const actorMax = roles
    .filter((r) => actorState?.roleSlugs.includes(r.slug))
    .reduce((m, r) => Math.max(m, r.priority), 0);
  const lockedSlugs = isOwner
    ? []
    : roles.filter((r) => r.priority >= actorMax).map((r) => r.slug);

  const initialPerms: Record<string, Effect> = {};
  for (const [permId, effect] of permMap) initialPerms[permId] = effect;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Button asChild variant="ghost" size="icon">
            <Link href="/users">
              <ArrowLeft className="size-4" />
            </Link>
          </Button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-semibold tracking-tight">
                {user.name ?? user.email}
              </h1>
              <Badge
                variant={
                  user.status === "active"
                    ? "default"
                    : user.status === "suspended"
                      ? "destructive"
                      : "outline"
                }
              >
                {user.status}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground">{user.email}</p>
          </div>
        </div>
        <UserStatusActions
          userId={id}
          status={user.status}
          canUpdate={canUpdate}
          canDelete={canDelete}
        />
      </div>

      <Tabs defaultValue="roles">
        <TabsList>
          <TabsTrigger value="roles">Roles</TabsTrigger>
          <TabsTrigger value="groups">Groups</TabsTrigger>
          <TabsTrigger value="permissions">Direct permissions</TabsTrigger>
        </TabsList>

        <TabsContent value="roles">
          <RoleToggleList
            roles={roles.map((r) => ({
              id: r.id,
              name: r.name,
              slug: r.slug,
              description: r.description,
              priority: r.priority,
              isSystem: r.isSystem,
            }))}
            enabledIds={[...roleIds]}
            setter={toggleUserRole.bind(null, id)}
            lockedSlugs={lockedSlugs}
          />
        </TabsContent>

        <TabsContent value="groups">
          <GroupToggleList
            groups={groups.map((g) => ({
              id: g.id,
              name: g.name,
              slug: g.slug,
              description: g.description,
            }))}
            enabledIds={[...groupIds]}
            setter={toggleUserGroup.bind(null, id)}
            disabled={!canUpdate}
          />
        </TabsContent>

        <TabsContent value="permissions">
          <p className="mb-4 text-sm text-muted-foreground">
            Per-user overrides take precedence over everything else. Use a deny
            to revoke something a role or group would otherwise grant.
          </p>
          <PermissionMatrix
            categories={categories.map((c) => ({
              category: c.category,
              items: c.items.map((p) => ({
                id: p.id,
                slug: p.slug,
                description: p.description,
              })),
            }))}
            initial={initialPerms}
            setter={setUserPermission.bind(null, id)}
            disabled={!canUpdate}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
