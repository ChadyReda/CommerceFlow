ALTER TABLE "cart_item" ADD COLUMN "options" jsonb DEFAULT '{}'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "order_item" ADD COLUMN "options" jsonb DEFAULT '{}'::jsonb NOT NULL;