import { NEXT_SPRINT } from "../../../shared/data/sprintPlanning.js";

/** A sprint still Active beside the next one; the validator only joins names, so any name serves. */
export const LIVE_SPRINT_NAME = "W1-S3";

/** The sprints Add Story may still target once the next sprint is planned beside the migrated one. */
export const ACTIVE_SPRINT_NAMES = [LIVE_SPRINT_NAME, NEXT_SPRINT.name] as const;
