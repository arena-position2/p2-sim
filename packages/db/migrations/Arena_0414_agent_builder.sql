CREATE TABLE IF NOT EXISTS "agent_builder" (
	"id" text PRIMARY KEY NOT NULL,
	"agent_name" text NOT NULL,
	"goals" text NOT NULL,
	"status" text DEFAULT 'DRAFT' NOT NULL,
	"current_stage" text DEFAULT 'STAGE_1_COMPLETED' NOT NULL,
	"conversation_id" text,
	"prd_path" text,
	"workflow_id" text,
	"required_tools" jsonb,
	"deploy_result" jsonb,
	"test_cases_result" jsonb,
	"user_id" text NOT NULL,
	"workspace_id" text NOT NULL,
	"created_by" text NOT NULL,
	"created_ts" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
ALTER TABLE "agent_builder" ADD CONSTRAINT "agent_builder_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "agent_builder" ADD CONSTRAINT "agent_builder_workspace_id_workspace_id_fk" FOREIGN KEY ("workspace_id") REFERENCES "public"."workspace"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "agent_builder" ADD CONSTRAINT "agent_builder_created_by_user_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "agent_builder_workspace_id_idx" ON "agent_builder" USING btree ("workspace_id");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "agent_builder_user_id_idx" ON "agent_builder" USING btree ("user_id");
