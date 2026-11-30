-- migration-safe: additive column for the generate-time structured brief
ALTER TABLE "generative_app_draft" ADD COLUMN "structured_brief" jsonb;
