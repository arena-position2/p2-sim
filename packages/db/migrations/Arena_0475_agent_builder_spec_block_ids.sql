-- Agent builder compiled block ids. Expand only: the deployed app neither reads nor writes it.
-- spec_block_ids: block id per compiled block, keyed by spec workflow id and the compiler's block
-- key, so a recompile reuses the ids and keeps the tool params already filled on those blocks.
ALTER TABLE "agent_builder" ADD COLUMN IF NOT EXISTS "spec_block_ids" jsonb;
