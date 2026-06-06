import {
  pgTable,
  text,
  timestamp,
  boolean,
  integer,
  primaryKey,
  pgEnum,
  index,
} from "drizzle-orm/pg-core";
import { users } from "./auth";

/**
 * Dynamic Access Control schema.
 *
 * The model is permission-centric. A `permission` is a data row (action +
 * resource), so new permissions can be minted at runtime as features ship —
 * nothing here is hard-coded into the app. Subjects (users, groups) and roles
 * are bound to permissions through junction tables, each carrying an `effect`
 * so we can express explicit *deny* as well as *allow*.
 *
 * Resolution precedence (most specific wins, deny breaks ties — see
 * `features/permissions/lib/resolve.ts`):
 *   user-direct  >  group-direct  >  role (via user)  >  role (via group)
 */

/** allow vs. explicit deny — deny always overrides allow at the same level. */
export const permissionEffect = pgEnum("permission_effect", ["allow", "deny"]);

// ---------------------------------------------------------------------------
// Core entities
// ---------------------------------------------------------------------------

export const roles = pgTable("role", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  description: text("description"),
  /** System roles (Owner, Co-Admin, Administrator) cannot be deleted/renamed. */
  isSystem: boolean("is_system").notNull().default(false),
  /** Higher wins in hierarchy checks. Owner = 100, Co-Admin = 90, Admin = 80. */
  priority: integer("priority").notNull().default(0),
  createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { mode: "date" })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export const groups = pgTable("group", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  description: text("description"),
  isSystem: boolean("is_system").notNull().default(false),
  createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { mode: "date" })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export const permissions = pgTable(
  "permission",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    /** e.g. "create", "read", "update", "delete", "manage". */
    action: text("action").notNull(),
    /** e.g. "product", "order", "user", or "*" for all resources. */
    resource: text("resource").notNull(),
    /** Canonical "resource:action" identifier, e.g. "product:create". */
    slug: text("slug").notNull().unique(),
    description: text("description"),
    /** Groups permissions in the UI, e.g. "Catalog", "Orders", "Access". */
    category: text("category"),
    /** System permissions are reserved by the platform and undeletable. */
    isSystem: boolean("is_system").notNull().default(false),
    createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
  },
  (t) => [index("permission_resource_idx").on(t.resource)],
);

// ---------------------------------------------------------------------------
// Membership: users <-> roles, users <-> groups, groups <-> roles
// ---------------------------------------------------------------------------

export const userRoles = pgTable(
  "user_role",
  {
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    roleId: text("role_id")
      .notNull()
      .references(() => roles.id, { onDelete: "cascade" }),
    assignedAt: timestamp("assigned_at", { mode: "date" })
      .notNull()
      .defaultNow(),
    assignedBy: text("assigned_by").references(() => users.id, {
      onDelete: "set null",
    }),
  },
  (t) => [primaryKey({ columns: [t.userId, t.roleId] })],
);

export const userGroups = pgTable(
  "user_group",
  {
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    groupId: text("group_id")
      .notNull()
      .references(() => groups.id, { onDelete: "cascade" }),
    assignedAt: timestamp("assigned_at", { mode: "date" })
      .notNull()
      .defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.groupId] })],
);

export const groupRoles = pgTable(
  "group_role",
  {
    groupId: text("group_id")
      .notNull()
      .references(() => groups.id, { onDelete: "cascade" }),
    roleId: text("role_id")
      .notNull()
      .references(() => roles.id, { onDelete: "cascade" }),
  },
  (t) => [primaryKey({ columns: [t.groupId, t.roleId] })],
);

// ---------------------------------------------------------------------------
// Permission bindings (each carries an allow/deny effect)
// ---------------------------------------------------------------------------

export const rolePermissions = pgTable(
  "role_permission",
  {
    roleId: text("role_id")
      .notNull()
      .references(() => roles.id, { onDelete: "cascade" }),
    permissionId: text("permission_id")
      .notNull()
      .references(() => permissions.id, { onDelete: "cascade" }),
    effect: permissionEffect("effect").notNull().default("allow"),
  },
  (t) => [primaryKey({ columns: [t.roleId, t.permissionId] })],
);

export const groupPermissions = pgTable(
  "group_permission",
  {
    groupId: text("group_id")
      .notNull()
      .references(() => groups.id, { onDelete: "cascade" }),
    permissionId: text("permission_id")
      .notNull()
      .references(() => permissions.id, { onDelete: "cascade" }),
    effect: permissionEffect("effect").notNull().default("allow"),
  },
  (t) => [primaryKey({ columns: [t.groupId, t.permissionId] })],
);

/** Direct per-user grants/denials — the highest-precedence ACL override. */
export const userPermissions = pgTable(
  "user_permission",
  {
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    permissionId: text("permission_id")
      .notNull()
      .references(() => permissions.id, { onDelete: "cascade" }),
    effect: permissionEffect("effect").notNull().default("allow"),
  },
  (t) => [primaryKey({ columns: [t.userId, t.permissionId] })],
);
