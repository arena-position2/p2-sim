import { RUN_IDLE } from "./runtime";

export const DEFAULT_MODEL = "claude-sonnet-4-6";

/** Starts empty. The app prompt, PRD, and endpoints all come from the builder inputs. */
export const INITIAL_STATE = {
  form: {},
  config: { endpoints: [] },
  run: RUN_IDLE,
};
