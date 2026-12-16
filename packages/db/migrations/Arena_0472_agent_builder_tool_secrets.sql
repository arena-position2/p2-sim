-- Agent builder columns added together. Both are nullable with no default: adding them
-- rewrites no rows, and the app version already deployed neither reads nor writes them.
-- tool_secrets: ciphertext for inline API keys held until a workflow block exists.
-- stale_from_step: earliest builder step that must be redone after an upstream edit.
ALTER TABLE "agent_builder" ADD COLUMN IF NOT EXISTS "tool_secrets" jsonb;
ALTER TABLE "agent_builder" ADD COLUMN IF NOT EXISTS "stale_from_step" text;
