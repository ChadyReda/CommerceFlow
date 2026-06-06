CREATE TABLE "meta_field" (
	"id" text PRIMARY KEY NOT NULL,
	"table_id" text NOT NULL,
	"name" text NOT NULL,
	"slug" text NOT NULL,
	"field_type" text NOT NULL,
	"required" boolean DEFAULT false NOT NULL,
	"unique" boolean DEFAULT false NOT NULL,
	"default_value" text,
	"options" jsonb,
	"config" jsonb,
	"placeholder" text,
	"help_text" text,
	"ordinal" integer DEFAULT 0 NOT NULL,
	"is_system" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "meta_record" (
	"id" text PRIMARY KEY NOT NULL,
	"table_id" text NOT NULL,
	"data" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_by" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "meta_relationship" (
	"id" text PRIMARY KEY NOT NULL,
	"source_table_id" text NOT NULL,
	"target_table_id" text NOT NULL,
	"source_field_id" text,
	"target_field_id" text,
	"junction_table_id" text,
	"type" text DEFAULT 'oneToMany' NOT NULL,
	"name" text NOT NULL,
	"slug" text NOT NULL,
	"is_system" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "meta_table" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"slug" text NOT NULL,
	"plural_name" text,
	"description" text,
	"is_system" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "meta_table_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
ALTER TABLE "meta_field" ADD CONSTRAINT "meta_field_table_id_meta_table_id_fk" FOREIGN KEY ("table_id") REFERENCES "public"."meta_table"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "meta_record" ADD CONSTRAINT "meta_record_table_id_meta_table_id_fk" FOREIGN KEY ("table_id") REFERENCES "public"."meta_table"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "meta_record" ADD CONSTRAINT "meta_record_created_by_user_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "meta_relationship" ADD CONSTRAINT "meta_relationship_source_table_id_meta_table_id_fk" FOREIGN KEY ("source_table_id") REFERENCES "public"."meta_table"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "meta_relationship" ADD CONSTRAINT "meta_relationship_target_table_id_meta_table_id_fk" FOREIGN KEY ("target_table_id") REFERENCES "public"."meta_table"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "meta_relationship" ADD CONSTRAINT "meta_relationship_source_field_id_meta_field_id_fk" FOREIGN KEY ("source_field_id") REFERENCES "public"."meta_field"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "meta_relationship" ADD CONSTRAINT "meta_relationship_target_field_id_meta_field_id_fk" FOREIGN KEY ("target_field_id") REFERENCES "public"."meta_field"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "meta_relationship" ADD CONSTRAINT "meta_relationship_junction_table_id_meta_table_id_fk" FOREIGN KEY ("junction_table_id") REFERENCES "public"."meta_table"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "meta_field_table_idx" ON "meta_field" USING btree ("table_id");--> statement-breakpoint
CREATE INDEX "meta_field_slug_idx" ON "meta_field" USING btree ("slug");--> statement-breakpoint
CREATE INDEX "meta_record_table_idx" ON "meta_record" USING btree ("table_id");--> statement-breakpoint
CREATE INDEX "meta_rel_source_idx" ON "meta_relationship" USING btree ("source_table_id");--> statement-breakpoint
CREATE INDEX "meta_rel_target_idx" ON "meta_relationship" USING btree ("target_table_id");--> statement-breakpoint
CREATE INDEX "meta_table_slug_idx" ON "meta_table" USING btree ("slug");