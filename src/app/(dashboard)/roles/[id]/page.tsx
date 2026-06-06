import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requirePermission } from "@/features/permissions/lib/guard";
import { getRole, getRolePermissionMap } from "@/features/roles/data";
import { setRolePermission } from "@/features/roles/actions";
import { listPermissionsByCategory } from "@/features/permissions/data";
import {
  PermissionMatrix,
  type Effect,
} from "@/components/permission-matrix";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default async function RoleEditorPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requirePermission("role:update");
  const { id } = await params;

  const role = await getRole(id);
  if (!role) notFound();

  const [categories, map] = await Promise.all([
    listPermissionsByCategory(),
    getRolePermissionMap(id),
  ]);

  const initial: Record<string, Effect> = {};
  for (const [permId, effect] of map) initial[permId] = effect;

  // Pre-bind the roleId so the matrix only deals with (permissionId, effect).
  const setter = setRolePermission.bind(null, id);

  const isOwner = role.slug === "owner";

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Button asChild variant="ghost" size="icon">
          <Link href="/roles">
            <ArrowLeft className="size-4" />
          </Link>
        </Button>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-semibold tracking-tight">
              {role.name}
            </h1>
            {role.isSystem ? <Badge variant="secondary">Built-in</Badge> : null}
          </div>
          <p className="text-sm text-muted-foreground">
            {role.description ?? role.slug}
          </p>
        </div>
      </div>

      {isOwner ? (
        <p className="rounded-md border bg-muted/40 px-4 py-3 text-sm text-muted-foreground">
          The Owner role always has unrestricted access (<code>*:*</code>) and
          cannot be edited.
        </p>
      ) : (
        <PermissionMatrix
          categories={categories.map((c) => ({
            category: c.category,
            items: c.items.map((p) => ({
              id: p.id,
              slug: p.slug,
              description: p.description,
            })),
          }))}
          initial={initial}
          setter={setter}
        />
      )}
    </div>
  );
}
