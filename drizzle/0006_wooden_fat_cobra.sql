CREATE TABLE "layout_block" (
	"id" text PRIMARY KEY NOT NULL,
	"layout_id" text NOT NULL,
	"block_type" text NOT NULL,
	"config" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"ordinal" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "product_layout" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"slug" text NOT NULL,
	"description" text,
	"is_default" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "product_layout_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
ALTER TABLE "product" ADD COLUMN "layout_id" text;--> statement-breakpoint
ALTER TABLE "layout_block" ADD CONSTRAINT "layout_block_layout_id_product_layout_id_fk" FOREIGN KEY ("layout_id") REFERENCES "public"."product_layout"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "layout_block_layout_idx" ON "layout_block" USING btree ("layout_id");--> statement-breakpoint
CREATE INDEX "product_layout_slug_idx" ON "product_layout" USING btree ("slug");--> statement-breakpoint
ALTER TABLE "product" ADD CONSTRAINT "product_layout_id_product_layout_id_fk" FOREIGN KEY ("layout_id") REFERENCES "public"."product_layout"("id") ON DELETE set null ON UPDATE no action;