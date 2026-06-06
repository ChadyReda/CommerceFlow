import NextAuth from "next-auth";
import type { JWT } from "next-auth/jwt";
import Credentials from "next-auth/providers/credentials";
import { DrizzleAdapter } from "@auth/drizzle-adapter";
import { eq } from "drizzle-orm";

import { authConfig } from "./auth.config";
import { db } from "@/db";
import { users, accounts, sessions, verificationTokens } from "@/db/schema";
import { verifyPassword } from "@/features/auth/lib/password";
import { loadUserAclState } from "@/features/permissions/lib/load";
import { loginSchema } from "@/features/auth/schemas";

interface AuthToken extends JWT {
  id: string;
  status: "active" | "invited" | "suspended";
  roleSlugs: string[];
}

/**
 * Full Auth.js instance (Node runtime). Adds the Drizzle adapter and the
 * Credentials provider on top of the edge-safe `authConfig`, and enriches the
 * JWT/session with the user's id, status and role slugs.
 */
export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  adapter: DrizzleAdapter(db, {
    usersTable: users,
    accountsTable: accounts,
    sessionsTable: sessions,
    verificationTokensTable: verificationTokens,
  }),
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(raw) {
        const parsed = loginSchema.safeParse(raw);
        if (!parsed.success) return null;

        const { email, password } = parsed.data;
        const user = await db.query.users.findFirst({
          where: eq(users.email, email.toLowerCase()),
        });

        if (!user?.passwordHash) return null;
        if (user.status === "suspended") return null;

        const ok = await verifyPassword(password, user.passwordHash);
        if (!ok) return null;

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          image: user.image,
          status: user.status,
        };
      },
    }),
  ],
  callbacks: {
    ...authConfig.callbacks,
    async jwt({ token, user, trigger }) {
      if (user?.id) {
        (token as AuthToken).id = user.id;
        (token as AuthToken).status = user.status ?? "active";
      }

      if ((token as AuthToken).id && (user || trigger === "update")) {
        const state = await loadUserAclState((token as AuthToken).id);
        (token as AuthToken).roleSlugs = state.roleSlugs;
      }

      return token;
    },
    session({ session, token }) {
      if (session.user) {
        const t = token as AuthToken;
        session.user.id = t.id;
        session.user.status = t.status;
        session.user.roleSlugs = t.roleSlugs ?? [];
      }
      return session;
    },
  },
});
