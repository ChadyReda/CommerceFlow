import type { InferSelectModel } from "drizzle-orm";
import type { siteSettings as siteSettingsTable } from "@/db/schema/settings";

export type SiteSettings = InferSelectModel<typeof siteSettingsTable>;

export interface SocialLink {
  platform: string;
  url: string;
  label?: string;
}

export interface Address {
  street?: string;
  city?: string;
  state?: string;
  zip?: string;
  country?: string;
}
