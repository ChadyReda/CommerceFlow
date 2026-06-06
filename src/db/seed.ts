/**
 * Idempotent seed: provisions the system permission catalog, the built-in
 * roles (Owner / Co-Admin / Administrator) with their grants, a demo group,
 * and bootstraps the Owner user from OWNER_EMAIL / OWNER_PASSWORD.
 *
 * Run with: npm run db:seed
 */
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { db } from "./index";
import {
  permissions,
  roles,
  groups,
  rolePermissions,
  groupRoles,
  groupPermissions,
  userRoles,
  users,
} from "./schema";
import {
  PERMISSION_DEFS,
  ROLE_DEFS,
  WILDCARD_SLUG,
} from "@/features/permissions/catalog";

async function upsertPermissions() {
  const defs = [
    ...PERMISSION_DEFS,
    {
      slug: WILDCARD_SLUG,
      resource: "*",
      action: "*",
      category: "Access",
      description: "Unrestricted access to everything (Owner).",
    },
  ];

  for (const def of defs) {
    await db
      .insert(permissions)
      .values({
        slug: def.slug,
        resource: def.resource,
        action: def.action,
        category: def.category,
        description: def.description,
        isSystem: true,
      })
      .onConflictDoNothing({ target: permissions.slug });
  }

  const rows = await db.select().from(permissions);
  return new Map(rows.map((r) => [r.slug, r.id]));
}

async function upsertRoles() {
  for (const def of ROLE_DEFS) {
    await db
      .insert(roles)
      .values({
        slug: def.slug,
        name: def.name,
        description: def.description,
        priority: def.priority,
        isSystem: true,
      })
      .onConflictDoNothing({ target: roles.slug });
  }

  const rows = await db.select().from(roles);
  return new Map(rows.map((r) => [r.slug, r.id]));
}

async function grantRolePermissions(
  roleIds: Map<string, string>,
  permIds: Map<string, string>,
) {
  const allExplicit = PERMISSION_DEFS.map((p) => p.slug);

  for (const def of ROLE_DEFS) {
    const roleId = roleIds.get(def.slug)!;
    const slugs = new Set<string>();

    if (def.wildcard) slugs.add(WILDCARD_SLUG);
    if (def.grants === "ALL_EXPLICIT") {
      allExplicit.forEach((s) => slugs.add(s));
    } else {
      def.grants.forEach((s) => slugs.add(s));
    }

    for (const slug of slugs) {
      const permissionId = permIds.get(slug);
      if (!permissionId) continue;
      await db
        .insert(rolePermissions)
        .values({ roleId, permissionId, effect: "allow" })
        .onConflictDoNothing();
    }
  }
}

async function seedGroups(
  roleIds: Map<string, string>,
  permIds: Map<string, string>,
) {
  const groupsDefs = [
    {
      slug: "marketing",
      name: "Marketing Team",
      description: "Manages product content and customer outreach.",
      role: undefined as string | undefined,
      permissions: [
        "product:read",
        "customer:read",
        "order:read",
      ],
    },
    {
      slug: "inventory",
      name: "Inventory Team",
      description: "Manages product listings, stock, and order fulfillment.",
      role: "administrator",
      permissions: [
        "product:create",
        "product:read",
        "product:update",
        "product:delete",
        "order:read",
        "order:update",
      ],
    },
    {
      slug: "support",
      name: "Support Team",
      description: "Handles customer inquiries and order issues.",
      role: undefined as string | undefined,
      permissions: [
        "customer:read",
        "customer:update",
        "order:read",
        "order:update",
        "product:read",
      ],
    },
    {
      slug: "operations",
      name: "Operations",
      description: "Day-to-day store operators.",
      role: "administrator",
      permissions: [],
    },
  ];

  for (const def of groupsDefs) {
    await db
      .insert(groups)
      .values({
        slug: def.slug,
        name: def.name,
        description: def.description,
      })
      .onConflictDoNothing({ target: groups.slug });

    const group = await db.query.groups.findFirst({
      where: eq(groups.slug, def.slug),
    });
    if (!group) continue;

    if (def.role) {
      const roleId = roleIds.get(def.role);
      if (roleId) {
        await db
          .insert(groupRoles)
          .values({ groupId: group.id, roleId })
          .onConflictDoNothing();
      }
    }

    for (const permSlug of def.permissions) {
      const permissionId = permIds.get(permSlug);
      if (permissionId) {
        await db
          .insert(groupPermissions)
          .values({ groupId: group.id, permissionId, effect: "allow" })
          .onConflictDoNothing();
      }
    }
  }
}

async function bootstrapOwner(roleIds: Map<string, string>) {
  const email = (process.env.OWNER_EMAIL ?? "owner@commerceflow.dev").toLowerCase();
  const password = process.env.OWNER_PASSWORD ?? "ChangeMe!123";

  const existing = await db.query.users.findFirst({
    where: eq(users.email, email),
  });

  let userId = existing?.id;
  if (!existing) {
    const passwordHash = await bcrypt.hash(password, 12);
    const [created] = await db
      .insert(users)
      .values({
        email,
        name: "Store Owner",
        passwordHash,
        status: "active",
        emailVerified: new Date(),
      })
      .returning({ id: users.id });
    userId = created.id;
    console.log(`  • created owner user: ${email}`);
  } else {
    console.log(`  • owner user already exists: ${email}`);
  }

  const ownerRoleId = roleIds.get("owner");
  if (userId && ownerRoleId) {
    await db
      .insert(userRoles)
      .values({ userId, roleId: ownerRoleId })
      .onConflictDoNothing();
  }
}

async function main() {
  console.log("Seeding CommerceFlow…");

  const permIds = await upsertPermissions();
  console.log(`  • permissions: ${permIds.size}`);

  const roleIds = await upsertRoles();
  console.log(`  • roles: ${roleIds.size}`);

  await grantRolePermissions(roleIds, permIds);
  console.log("  • role permissions granted");

  await seedGroups(roleIds, permIds);
  console.log("  • groups ready");

  await bootstrapOwner(roleIds);

  console.log("Done.");
  process.exit(0);
}

main().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
