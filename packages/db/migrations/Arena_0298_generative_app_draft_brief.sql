-- migration-safe: additive column for the original generate brief
ALTER TABLE "generative_app_draft" ADD COLUMN "brief" text;
