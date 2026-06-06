import "server-only";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { loadUserAclState } from "./load";
import { decide } from "./decide";
import type { PermissionSlug } from "../types";

/** The shape we expose from the session throughout the app. */
export interface SessionUser {
  id: string;
  name?: string | null;
  email?: string | null;
  image?: string | null;
  status: "active" | "invited" | "suspended";
  roleSlugs: string[];
}

/** Current session user, or null if unauthenticated. */
export async function getSessionUser(): Promise<SessionUser | null> {
  const session = await auth();
  return (session?.user as SessionUser | undefined) ?? null;
}

/** Require an authenticated session; redirect to /login otherwise. */
export async function requireAuth(): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  return user;
}

/** Does an arbitrary user have the requested "resource:action"? */
export async function canUser(
  userId: string,
  permission: PermissionSlug,
): Promise<boolean> {
  const state = await loadUserAclState(userId);
  return decide(state, permission);
}

/** Does the *current* user have the requested permission? */
export async function can(permission: PermissionSlug): Promise<boolean> {
  const user = await getSessionUser();
  if (!user) return false;
  return canUser(user.id, permission);
}

/**
 * Authorize the current user for a permission. Redirects unauthenticated users
 * to /login and forbidden users to /403. Returns the user when allowed so call
 * sites can use it directly.
 */
export async function requirePermission(
  permission: PermissionSlug,
): Promise<SessionUser> {
  const user = await requireAuth();
  const allowed = await canUser(user.id, permission);
  if (!allowed) redirect("/403");
  return user;
}

/** Coarse, role-based check using the slugs carried on the session. */
export function hasRole(user: SessionUser | null, ...slugs: string[]): boolean {
  if (!user) return false;
  return slugs.some((s) => user.roleSlugs.includes(s));
}
