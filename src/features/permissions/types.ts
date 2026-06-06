/** allow grants access; deny explicitly revokes it (deny wins ties). */
export type Effect = "allow" | "deny";

/** A permission binding flattened to the slug + its effect. */
export interface PermissionBinding {
  slug: string;
  effect: Effect;
}

/**
 * Everything needed to decide a single user's access, grouped by precedence
 * level. Higher levels in the list override lower ones.
 */
export interface UserAclState {
  userId: string;
  /** Direct per-user grants/denials — highest precedence. */
  user: PermissionBinding[];
  /** Grants/denials inherited from the user's groups. */
  group: PermissionBinding[];
  /** Grants/denials from roles (assigned directly or via groups). */
  role: PermissionBinding[];
  /** Role slugs the user holds — used for coarse, role-based gating. */
  roleSlugs: string[];
}

/** A permission requested as "resource:action", e.g. "product:create". */
export type PermissionSlug = `${string}:${string}`;
