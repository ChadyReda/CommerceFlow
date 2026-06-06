"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { eq } from "drizzle-orm";
import { siteSettings } from "@/db/schema/settings";
import { auth } from "@/auth";

export async function updateSettings(data: {
  siteName?: string;
  logo?: string;
  contactEmail?: string;
  contactPhone?: string;
  address?: Record<string, unknown>;
  socialLinks?: { platform: string; url: string; label?: string }[];
  currency?: string;
  taxRate?: string;
  taxIncluded?: string;
  aiApiKey?: string;
  aiModel?: string;
}) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");

  const existing = await db
    .select()
    .from(siteSettings)
    .limit(1)
    .then((r) => r[0] ?? null);

  if (existing) {
    await db
      .update(siteSettings)
      .set(data)
      .where(eq(siteSettings.id, "default"));
  } else {
    await db
      .insert(siteSettings)
      .values({ id: "default", ...data });
  }

  revalidatePath("/settings");
}
