-- Agent builder background agents: the schedule is off until the user turns it on.
-- Expand only: a constant default is a metadata-only change, and existing rows read false.
ALTER TABLE "agent_builder" ADD COLUMN IF NOT EXISTS "schedule_enabled" boolean DEFAULT false NOT NULL;
