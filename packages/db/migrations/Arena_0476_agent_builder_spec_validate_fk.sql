-- Contract phase for Agent Builder typed spec: validate the workflow_folder_id foreign key
-- added NOT VALID in Arena_0473. Uses SHARE UPDATE EXCLUSIVE, so reads and writes stay online.
ALTER TABLE "agent_builder" VALIDATE CONSTRAINT "agent_builder_workflow_folder_id_folder_id_fk";
