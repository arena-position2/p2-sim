-- Agent builder requirements checklist: which build decisions the clarify conversation settled.
-- Expand only: existing agents have null and get a checklist on their next clarify turn or PRD.
ALTER TABLE "agent_builder" ADD COLUMN IF NOT EXISTS "requirements" jsonb;
