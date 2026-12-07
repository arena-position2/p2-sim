-- Each drop autocommits under a short lock timeout so a busy table fails fast for migrate.ts to retry
-- rather than queue traffic behind its ACCESS EXCLUSIVE lock. rate_limit_bucket has no FKs.
COMMIT;--> statement-breakpoint
SET lock_timeout = '100ms';--> statement-breakpoint
-- Arena still reads and writes organization.whitelabel_settings. Upstream dropped the column
-- because Sim removed whitelabeling. Leave the column in place.
-- migration-safe: rate_limit_bucket drop below is unchanged.
-- migration-safe: contract of #10272 (shipped in v0.9.65): Redis is required and the Postgres token bucket and provider-capacity store that used rate_limit_bucket were removed.
DROP TABLE IF EXISTS "rate_limit_bucket";--> statement-breakpoint
SET lock_timeout = '5s';
