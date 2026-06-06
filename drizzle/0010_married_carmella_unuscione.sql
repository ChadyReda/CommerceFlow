ALTER TABLE "site_settings" ADD COLUMN "ai_api_key" text;--> statement-breakpoint
ALTER TABLE "site_settings" ADD COLUMN "ai_model" text DEFAULT 'openai/gpt-4o-mini' NOT NULL;