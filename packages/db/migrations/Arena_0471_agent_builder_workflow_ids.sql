-- Lists every workflow an agent build created (primary plus any linked sub-workflows).
-- Nullable with no default: adding it rewrites no rows, and the app version already deployed
-- neither reads nor writes it.
ALTER TABLE "agent_builder" ADD COLUMN IF NOT EXISTS "workflow_ids" jsonb;
