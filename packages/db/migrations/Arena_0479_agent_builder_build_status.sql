-- Agent builder build state: the last workflow build's outcome, its error, and the build lease.
-- Expand only: existing agents have null values and keep their current behavior.
ALTER TABLE "agent_builder" ADD COLUMN IF NOT EXISTS "build_status" text;
ALTER TABLE "agent_builder" ADD COLUMN IF NOT EXISTS "build_error" text;
ALTER TABLE "agent_builder" ADD COLUMN IF NOT EXISTS "build_started_at" timestamp with time zone;
