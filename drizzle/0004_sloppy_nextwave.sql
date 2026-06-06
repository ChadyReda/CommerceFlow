CREATE TABLE "form_config" (
	"id" text PRIMARY KEY NOT NULL,
	"table_id" text NOT NULL,
	"name" text NOT NULL,
	"slug" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "form_config_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "form_field_placement" (
	"id" text PRIMARY KEY NOT NULL,
	"section_id" text NOT NULL,
	"field_id" text NOT NULL,
	"column_index" integer DEFAULT 0 NOT NULL,
	"ordinal" integer DEFAULT 0 NOT NULL,
	"required" boolean,
	"read_only" boolean,
	"hidden" boolean,
	"label" text,
	"placeholder" text,
	"help_text" text,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "form_section" (
	"id" text PRIMARY KEY NOT NULL,
	"tab_id" text NOT NULL,
	"label" text,
	"columns" integer DEFAULT 1 NOT NULL,
	"ordinal" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "form_tab" (
	"id" text PRIMARY KEY NOT NULL,
	"form_id" text NOT NULL,
	"label" text NOT NULL,
	"ordinal" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "form_config" ADD CONSTRAINT "form_config_table_id_meta_table_id_fk" FOREIGN KEY ("table_id") REFERENCES "public"."meta_table"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "form_field_placement" ADD CONSTRAINT "form_field_placement_section_id_form_section_id_fk" FOREIGN KEY ("section_id") REFERENCES "public"."form_section"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "form_field_placement" ADD CONSTRAINT "form_field_placement_field_id_meta_field_id_fk" FOREIGN KEY ("field_id") REFERENCES "public"."meta_field"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "form_section" ADD CONSTRAINT "form_section_tab_id_form_tab_id_fk" FOREIGN KEY ("tab_id") REFERENCES "public"."form_tab"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "form_tab" ADD CONSTRAINT "form_tab_form_id_form_config_id_fk" FOREIGN KEY ("form_id") REFERENCES "public"."form_config"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "form_config_table_idx" ON "form_config" USING btree ("table_id");--> statement-breakpoint
CREATE INDEX "ffp_section_idx" ON "form_field_placement" USING btree ("section_id");--> statement-breakpoint
CREATE INDEX "form_section_tab_idx" ON "form_section" USING btree ("tab_id");--> statement-breakpoint
CREATE INDEX "form_tab_form_idx" ON "form_tab" USING btree ("form_id");