import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requirePermission, can } from "@/features/permissions/lib/guard";
import {
  getGroup,
  getGroupRoleIds,
  getGroupPermissionMap,
  getGroupMembers,
  getNonMembers,
} from "@/features/groups/data";
import {
  toggleGroupRole,
  setGroupPermission,
} from "@/features/groups/actions";
import { listRoles } from "@/features/roles/data";
import { listPermissionsByCategory } from "@/features/permissions/data";
import { RoleToggleList } from "@/components/role-toggle-list";
import { PermissionMatrix, type Effect } from "@/components/permission-matrix";
import { MemberManager } from "@/features/groups/components/member-manager";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";

export default async function GroupDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requirePermission("group:read");
  const { id } = await params;

  const group = await getGroup(id);
  if (!group) notFound();

  const canEdit = await can("group:update");
  const [roles, enabledRoleIds, categories, permMap, members, candidates] =
    await Promise.all([
      listRoles(),
      getGroupRoleIds(id),
      listPermissionsByCategory(),
      getGroupPermissionMap(id),
      getGroupMembers(id),
      getNonMembers(id),
    ]);

  const initialPerms: Record<string, Effect> = {};
  for (const [permId, effect] of permMap) initialPerms[permId] = effect;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Button asChild variant="ghost" size="icon">
          <Link href="/groups">
            <ArrowLeft className="size-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            {group.name}
          </h1>
          <p className="text-sm text-muted-foreground">
            {group.description ?? group.slug}
          </p>
        </div>
      </div>

      <Tabs defaultValue="members">
        <TabsList>
          <TabsTrigger value="members">Members</TabsTrigger>
          <TabsTrigger value="roles">Roles</TabsTrigger>
          <TabsTrigger value="permissions">Direct permissions</TabsTrigger>
        </TabsList>

        <TabsContent value="members">
          <MemberManager
            groupId={id}
            members={members}
            candidates={candidates}
            canEdit={canEdit}
          />
        </TabsContent>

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
            enabledIds={[...enabledRoleIds]}
            setter={toggleGroupRole.bind(null, id)}
          />
        </TabsContent>

        <TabsContent value="permissions">
          <p className="mb-4 text-sm text-muted-foreground">
            Direct permissions apply to every member and override role grants.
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
            setter={setGroupPermission.bind(null, id)}
            disabled={!canEdit}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
