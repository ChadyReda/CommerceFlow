import type { DefaultSession } from "next-auth";

/**
 * Augment Auth.js session/JWT with the fields the platform carries.
 * `roleSlugs` enables coarse, role-based gating in middleware without a DB hit;
 * fine-grained permission checks are resolved live server-side.
 */
declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      status: "active" | "invited" | "suspended";
      roleSlugs: string[];
    } & DefaultSession["user"];
  }

  interface User {
    status?: "active" | "invited" | "suspended";
  }
}

declare module "@auth/core/jwt" {
  interface JWT {
    id: string;
    status: "active" | "invited" | "suspended";
    roleSlugs: string[];
  }
}
