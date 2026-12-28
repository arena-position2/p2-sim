-- Agent builder account choice: which OAuth credential a tool uses when several match.
-- Expand only: existing agents have null and keep the previous single-account fill.
ALTER TABLE "agent_builder" ADD COLUMN IF NOT EXISTS "tool_accounts" jsonb;
