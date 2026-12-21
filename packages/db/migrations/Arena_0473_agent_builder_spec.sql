-- Agent builder typed spec. Expand only: the deployed app neither reads nor writes these columns.
-- spec: the typed agent definition the builder compiles into workflows, tests, and the UI.
-- spec_revision: bumped on every spec write; a write that read an older revision is refused.
-- workflow_folder_id: the sidebar folder holding the agent's main and sub-workflows.
ALTER TABLE "agent_builder" ADD COLUMN IF NOT EXISTS "spec" jsonb;
ALTER TABLE "agent_builder" ADD COLUMN IF NOT EXISTS "spec_revision" integer DEFAULT 0 NOT NULL;
ALTER TABLE "agent_builder" ADD COLUMN IF NOT EXISTS "workflow_folder_id" text;
-- spec_workflow_ids: the workflow compiled for each spec workflow, keyed by spec workflow id.
-- compiled_spec_revision: the spec revision those workflows were compiled from.
ALTER TABLE "agent_builder" ADD COLUMN IF NOT EXISTS "spec_workflow_ids" jsonb;
ALTER TABLE "agent_builder" ADD COLUMN IF NOT EXISTS "compiled_spec_revision" integer;
-- Every existing row has a null workflow_folder_id, so NOT VALID skips no row that could violate it,
-- and every write from here on is checked.
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'agent_builder_workflow_folder_id_folder_id_fk'
  ) THEN
    ALTER TABLE "agent_builder" ADD CONSTRAINT "agent_builder_workflow_folder_id_folder_id_fk" FOREIGN KEY ("workflow_folder_id") REFERENCES "public"."folder"("id") ON DELETE set null ON UPDATE no action NOT VALID;
  END IF;
END $$;
