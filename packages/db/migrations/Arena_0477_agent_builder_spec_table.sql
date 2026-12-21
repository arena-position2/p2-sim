-- Agent builder records class: agent-owned Sim Table and field-to-column id map.
-- Expand only: existing agents have null values for both columns.
ALTER TABLE "agent_builder" ADD COLUMN IF NOT EXISTS "spec_table_id" text;
ALTER TABLE "agent_builder" ADD COLUMN IF NOT EXISTS "spec_table_column_ids" jsonb;
-- Every existing row has a null spec_table_id, so NOT VALID skips no row that could violate it,
-- and every write from here on is checked.
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'agent_builder_spec_table_id_user_table_definitions_id_fk'
  ) THEN
    ALTER TABLE "agent_builder" ADD CONSTRAINT "agent_builder_spec_table_id_user_table_definitions_id_fk" FOREIGN KEY ("spec_table_id") REFERENCES "public"."user_table_definitions"("id") ON DELETE set null ON UPDATE no action NOT VALID;
  END IF;
END $$;
