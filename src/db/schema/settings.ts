import { pgTable, text, timestamp, jsonb, numeric } from "drizzle-orm/pg-core";

export const siteSettings = pgTable("site_settings", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => "default"),
  siteName: text("site_name").notNull().default("CommerceFlow"),
  logo: text("logo"),
  contactEmail: text("contact_email"),
  contactPhone: text("contact_phone"),
  address: jsonb("address").$type<{
    street?: string;
    city?: string;
    state?: string;
    zip?: string;
    country?: string;
  }>().default({}),
  socialLinks: jsonb("social_links").$type<
    { platform: string; url: string; label?: string }[]
  >().default([]),
  currency: text("currency").notNull().default("USD"),
  taxRate: numeric("tax_rate", { precision: 5, scale: 2 }).notNull().default("8.00"),
  taxIncluded: text("tax_included").notNull().default("excluded"),
  aiApiKey: text("ai_api_key"),
  aiModel: text("ai_model").notNull().default("openai/gpt-4o-mini"),
  createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { mode: "date" })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});
