import type { Effect, PermissionBinding, UserAclState } from "../types";

/**
 * Pure decision engine — no I/O, fully unit-testable.
 *
 * Given a user's ACL state and a requested "resource:action", decide whether
 * access is granted. The model has two axes:
 *
 *   1. Subject precedence:  user-direct  >  group  >  role
 *   2. Slug specificity:    exact  >  "resource:*"  >  "*:*"
 *
 * We walk subject levels from most to least specific. At the first level that
 * has *any* matching binding, the most specific matching slug decides — and
 * within that, an explicit `deny` always beats `allow`. If no level has a
 * matching binding, the default is deny.
 *
 * This makes overrides intuitive: a direct user `deny` beats a role `allow`,
 * an exact `deny` beats a `resource:*` `allow` at the same level, and an Owner
 * holding `*:*` is granted everything unless something more specific denies it.
 */
export function decide(state: UserAclState, requested: string): boolean {
  const [resource, action] = splitSlug(requested);
  const candidates = [
    `${resource}:${action}`, // exact
    `${resource}:*`, // all actions on the resource
    `*:*`, // everything
  ];

  for (const level of [state.user, state.group, state.role]) {
    for (const candidate of candidates) {
      const effect = effectFor(level, candidate);
      if (effect) return effect === "allow";
    }
  }

  return false; // default deny
}

/** Resolve the effect for a single slug within one level (deny wins). */
function effectFor(
  bindings: PermissionBinding[],
  slug: string,
): Effect | undefined {
  let found: Effect | undefined;
  for (const b of bindings) {
    if (b.slug !== slug) continue;
    if (b.effect === "deny") return "deny";
    found = "allow";
  }
  return found;
}

function splitSlug(slug: string): [string, string] {
  const idx = slug.indexOf(":");
  if (idx === -1) return [slug, "*"];
  return [slug.slice(0, idx), slug.slice(idx + 1)];
}

/**
 * Flatten a user's full ACL state into the set of effective permission slugs
 * (those that resolve to `allow`). Useful for UI hints and JWT/session
 * snapshots. Wildcards are preserved as-is.
 */
export function effectivePermissions(state: UserAclState): string[] {
  const all = new Set<string>();
  for (const level of [state.user, state.group, state.role]) {
    for (const b of level) all.add(b.slug);
  }
  return [...all].filter((slug) => decide(state, slug));
}
