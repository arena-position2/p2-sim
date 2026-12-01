-- Audience/visibility fields for chat/app deploy (generic-agents workspaces).
-- Additive with defaults — already-deployed app code ignores these columns.
-- Defaults match the deploy UI: show to all users + public (not private).
ALTER TABLE "chat" ADD COLUMN IF NOT EXISTS "specific_users" json DEFAULT '[]';
ALTER TABLE "chat" ADD COLUMN IF NOT EXISTS "show_to_all_users" boolean NOT NULL DEFAULT true;
ALTER TABLE "chat" ADD COLUMN IF NOT EXISTS "private" boolean NOT NULL DEFAULT false;
