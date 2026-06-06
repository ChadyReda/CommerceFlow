CREATE TABLE "product_type" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"slug" text NOT NULL,
	"description" text,
	"is_system" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "product_type_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "product_type_field" (
	"id" text PRIMARY KEY NOT NULL,
	"product_type_id" text NOT NULL,
	"name" text NOT NULL,
	"slug" text NOT NULL,
	"field_type" text NOT NULL,
	"required" boolean DEFAULT false NOT NULL,
	"options" jsonb,
	"config" jsonb,
	"placeholder" text,
	"ordinal" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "product" ADD COLUMN "type_id" text;--> statement-breakpoint
ALTER TABLE "product" ADD COLUMN "custom_fields" jsonb DEFAULT '{}'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "product_type_field" ADD CONSTRAINT "product_type_field_product_type_id_product_type_id_fk" FOREIGN KEY ("product_type_id") REFERENCES "public"."product_type"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "product_type_slug_idx" ON "product_type" USING btree ("slug");--> statement-breakpoint
CREATE INDEX "ptf_type_idx" ON "product_type_field" USING btree ("product_type_id");--> statement-breakpoint
ALTER TABLE "product" ADD CONSTRAINT "product_type_id_product_type_id_fk" FOREIGN KEY ("type_id") REFERENCES "public"."product_type"("id") ON DELETE set null ON UPDATE no action;