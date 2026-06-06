CREATE TABLE "site_settings" (
	"id" text PRIMARY KEY NOT NULL,
	"site_name" text DEFAULT 'CommerceFlow' NOT NULL,
	"logo" text,
	"contact_email" text,
	"contact_phone" text,
	"address" jsonb DEFAULT '{}'::jsonb,
	"social_links" jsonb DEFAULT '[]'::jsonb,
	"currency" text DEFAULT 'USD' NOT NULL,
	"tax_rate" numeric(5, 2) DEFAULT '8.00' NOT NULL,
	"tax_included" text DEFAULT 'excluded' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
