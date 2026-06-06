import type { NextAuthConfig } from "next-auth";
import type { JWT } from "next-auth/jwt";

interface AuthToken extends JWT {
  id: string;
  status: "active" | "invited" | "suspended";
  roleSlugs: string[];
}

/**
 * Edge-safe Auth.js config.
 *
 * This file is imported by `middleware.ts`, so it must NOT pull in Node-only
 * code (database driver, bcrypt). Providers that need those — i.e. the
 * Credentials provider — are added in `auth.ts` instead. Here we keep only
 * routing, the session strategy, and the lightweight callbacks used for route
 * protection.
 */
export const authConfig = {
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
    maxAge: 60 * 60 * 24 * 30, // 30 days
  },
  providers: [], // populated in auth.ts
  callbacks: {
    /**
     * Expose role slugs on the session so middleware can check dashboard
     * access without a database call. The actual values are written into the
     * JWT by the full jwt callback in auth.ts.
     */
    session({ session, token }) {
      if (session.user) {
        const t = token as unknown as AuthToken;
        const s = session.user as unknown as Record<string, unknown>;
        s.roleSlugs = t.roleSlugs ?? [];
        s.status = t.status ?? "active";
      }
      return session;
    },
    /**
     * Gatekeeper for the matched middleware routes. Returning false (or a
     * Response) blocks; true allows. Detailed authorization happens in Server
     * Components/Actions via the permission engine.
     */
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const user = auth?.user as AuthToken | undefined;
      const isSuspended = user?.status === "suspended";
      const isOnAuthPage =
        nextUrl.pathname.startsWith("/login") ||
        nextUrl.pathname.startsWith("/register");

      const dashboardPrefixes = [
        "/dashboard", "/cms", "/settings", "/ai",
        "/users", "/groups", "/roles", "/permissions",
        "/metadata", "/form-designer", "/product-layouts",
        "/product-types", "/categories", "/collections", "/inventory",
        "/products",    // admin product list + edit ([slug] pages under dashboard)
      ];
      const isDashboardRoute = dashboardPrefixes.some(
        (p) => nextUrl.pathname === p || nextUrl.pathname.startsWith(p),
      );

      const authRequiredPrefixes = ["/cart", "/checkout", "/orders"];
      const isAuthRequired = authRequiredPrefixes.some(
        (p) => nextUrl.pathname === p || nextUrl.pathname.startsWith(p + "/"),
      );

      if (isOnAuthPage) {
        // Bounce already-authenticated users away from login/register.
        if (isLoggedIn && !isSuspended) {
          if (user?.roleSlugs?.length) {
            return Response.redirect(new URL("/dashboard", nextUrl));
          }
          return Response.redirect(new URL("/", nextUrl));
        }
        return true;
      }

      // Dashboard routes: require at least one role assignment.
      if (isDashboardRoute) {
        if (!isLoggedIn || isSuspended) return false;
        if (!user?.roleSlugs || user.roleSlugs.length === 0) {
          return Response.redirect(new URL("/403", nextUrl));
        }
        return true;
      }

      // Cart/checkout/orders require login.
      if (isAuthRequired) {
        if (!isLoggedIn || isSuspended) return false;
        return true;
      }

      // All other public routes (home, shop, CMS pages) are open.
      return true;
    },
  },
} satisfies NextAuthConfig;
