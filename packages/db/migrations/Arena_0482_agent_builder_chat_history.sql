-- Agent app chat history, stored per signed-in user and agent.
-- Expand only: existing apps start with an empty history.
CREATE TABLE IF NOT EXISTS "agent_builder_chat_history" (
  "id" text PRIMARY KEY NOT NULL,
  "agent_id" text NOT NULL,
  "user_id" text NOT NULL,
  "conversations" jsonb NOT NULL,
  "messages" jsonb NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
ALTER TABLE "agent_builder_chat_history" ADD CONSTRAINT "agent_builder_chat_history_agent_id_agent_builder_id_fk" FOREIGN KEY ("agent_id") REFERENCES "public"."agent_builder"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "agent_builder_chat_history" ADD CONSTRAINT "agent_builder_chat_history_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;
CREATE UNIQUE INDEX IF NOT EXISTS "agent_builder_chat_history_agent_user_idx" ON "agent_builder_chat_history" USING btree ("agent_id","user_id");
