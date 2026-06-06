import NextAuth from "next-auth";
import { authConfig } from "@/auth.config";

/**
 * Edge middleware for route protection. Built from the edge-safe `authConfig`
 * (no DB/bcrypt), it runs the `authorized` callback on every matched route to
 * enforce authentication and redirect logic. Fine-grained, permission-level
 * authorization is handled inside Server Components and Server Actions.
 */
export const { auth: middleware } = NextAuth(authConfig);

export const config = {
  // Run on everything except Next internals, the auth API, and static assets.
  matcher: [
    "/((?!api/auth|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
