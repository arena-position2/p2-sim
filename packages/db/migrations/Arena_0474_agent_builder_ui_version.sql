-- Agent builder UI versions. Expand only: a new table the deployed app neither reads nor writes.
-- Each row is one compiled or revised agent screen, so an edit can be undone or restored.
CREATE TABLE IF NOT EXISTS "agent_builder_ui_version" (
	"id" text PRIMARY KEY NOT NULL,
	"agent_id" text NOT NULL,
	"version" integer NOT NULL,
	"spec" jsonb NOT NULL,
	"theme" jsonb,
	"slots" jsonb,
	"spec_revision" integer,
	"layout" text,
	"tier" text NOT NULL,
	"request" text,
	"reply" text,
	"created_by" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'agent_builder_ui_version_agent_id_agent_builder_id_fk'
  ) THEN
    ALTER TABLE "agent_builder_ui_version" ADD CONSTRAINT "agent_builder_ui_version_agent_id_agent_builder_id_fk" FOREIGN KEY ("agent_id") REFERENCES "public"."agent_builder"("id") ON DELETE cascade ON UPDATE no action;
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'agent_builder_ui_version_created_by_user_id_fk'
  ) THEN
    ALTER TABLE "agent_builder_ui_version" ADD CONSTRAINT "agent_builder_ui_version_created_by_user_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;
  END IF;
END $$;
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "agent_builder_ui_version_agent_version_idx" ON "agent_builder_ui_version" USING btree ("agent_id","version");
