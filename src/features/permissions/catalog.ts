/**
 * Canonical catalog of system permissions and built-in roles.
 *
 * This is the source of truth the seed reads from. Permissions are still
 * *dynamic* — admins can mint new ones at runtime — but the entries here are
 * marked `isSystem` so the platform always ships with a coherent baseline that
 * cannot be deleted out from under it.
 */

export type Action = string;

/** Resource -> actions it supports. Generates one permission per pair. */
export const RESOURCE_ACTIONS: Record<
  string,
  { category: string; actions: { action: Action; description: string }[] }
> = {
  user: {
    category: "Access",
    actions: [
      { action: "create", description: "Invite and create users" },
      { action: "read", description: "View users" },
      { action: "update", description: "Edit users and their assignments" },
      { action: "delete", description: "Delete or suspend users" },
    ],
  },
  group: {
    category: "Access",
    actions: [
      { action: "create", description: "Create groups" },
      { action: "read", description: "View groups" },
      { action: "update", description: "Edit groups and membership" },
      { action: "delete", description: "Delete groups" },
    ],
  },
  role: {
    category: "Access",
    actions: [
      { action: "create", description: "Create roles" },
      { action: "read", description: "View roles" },
      { action: "update", description: "Edit roles and their permissions" },
      { action: "delete", description: "Delete roles" },
    ],
  },
  permission: {
    category: "Access",
    actions: [
      { action: "read", description: "View the permission catalog" },
      { action: "create", description: "Mint new dynamic permissions" },
      { action: "assign", description: "Grant or deny permissions to subjects" },
    ],
  },
  product: {
    category: "Catalog",
    actions: [
      { action: "create", description: "Create products" },
      { action: "read", description: "View products" },
      { action: "update", description: "Edit products" },
      { action: "delete", description: "Delete products" },
    ],
  },
  order: {
    category: "Orders",
    actions: [
      { action: "read", description: "View orders" },
      { action: "update", description: "Update order status" },
      { action: "refund", description: "Issue refunds" },
    ],
  },
  customer: {
    category: "Customers",
    actions: [
      { action: "read", description: "View customers" },
      { action: "update", description: "Edit customer details" },
    ],
  },
  settings: {
    category: "Settings",
    actions: [
      { action: "read", description: "View store settings" },
      { action: "update", description: "Change store settings" },
    ],
  },
};

export interface PermissionDef {
  slug: string;
  resource: string;
  action: string;
  category: string;
  description: string;
}

/** Flat list of all system permission definitions derived from the matrix. */
export const PERMISSION_DEFS: PermissionDef[] = Object.entries(
  RESOURCE_ACTIONS,
).flatMap(([resource, { category, actions }]) =>
  actions.map(({ action, description }) => ({
    slug: `${resource}:${action}`,
    resource,
    action,
    category,
    description,
  })),
);

/** The global wildcard permission held by Owner. */
export const WILDCARD_SLUG = "*:*";

export interface RoleDef {
  slug: string;
  name: string;
  description: string;
  priority: number;
  /**
   * Permission slugs granted (allow). `"*"` is a sentinel meaning "every
   * non-wildcard system permission"; the literal WILDCARD_SLUG grants the
   * true catch-all (auto-includes future permissions too).
   */
  grants: string[] | "ALL_EXPLICIT";
  /** When true, role is granted the wildcard permission. */
  wildcard?: boolean;
}

/**
 * Built-in roles, highest authority first.
 *
 *  - Owner:         the wildcard — everything, including permissions added later.
 *  - Co-Admin:      every explicit system permission, but not the wildcard, so
 *                   newly-minted permissions aren't auto-granted.
 *  - Administrator: full operational control (catalog/orders/customers) plus
 *                   read access to the access-control surfaces, but cannot
 *                   modify users, groups, roles or permission assignments.
 */
export const ROLE_DEFS: RoleDef[] = [
  {
    slug: "owner",
    name: "Owner",
    description: "Full, unrestricted control of the store.",
    priority: 100,
    grants: [],
    wildcard: true,
  },
  {
    slug: "co-admin",
    name: "Co-Admin",
    description: "Full administrative access across all current features.",
    priority: 90,
    grants: "ALL_EXPLICIT",
  },
  {
    slug: "administrator",
    name: "Administrator",
    description:
      "Manages catalog, orders and customers; read-only on access control.",
    priority: 80,
    grants: [
      "product:create",
      "product:read",
      "product:update",
      "product:delete",
      "order:read",
      "order:update",
      "order:refund",
      "customer:read",
      "customer:update",
      "settings:read",
      "user:read",
      "group:read",
      "role:read",
      "permission:read",
    ],
  },
];
