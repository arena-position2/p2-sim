-- Stores the settled json-render spec for an agent builder UI. Nullable with no default:
-- adding it rewrites no rows, and the app version already deployed neither reads nor writes it.
ALTER TABLE "agent_builder" ADD COLUMN IF NOT EXISTS "ui_result" jsonb;
