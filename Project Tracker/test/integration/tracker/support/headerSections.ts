import { randomUUID } from "node:crypto";

import { REFERENCE } from "../../../../srv/modules/shared/constants.js";
import { STORE_TABLES } from "../../../shared/data/storeTables.js";
import { ACTORS } from "../../../shared/data/world.js";
import { REASON_TARGET_KIND } from "../../../shared/data/workspaceHeader.js";

import type {
  HealthReasonItem,
  WorkspaceHeaderView,
} from "./readWorkspaceHeader.js";

/**
 * The gate tile as one read carries it. Numbers are normalised from the wire's
 * Decimal form; a value the read did not carry stays `undefined`, so a missing
 * element never reads as the empty state's null.
 */
export interface GateTile {
  total: number | null | undefined;
  passed: number | null | undefined;
  failed: number | null | undefined;
  linesPct: number | null | undefined;
  branchesPct: number | null | undefined;
  /** The run's execution date, `YYYY-MM-DD`. */
  executedOn: string | null | undefined;
  initiativeName: string | null | undefined;
}

/** Section 1 as one read carries it. */
export interface CurrentInitiative {
  id: string | null | undefined;
  name: string | null | undefined;
  status: string | null | undefined;
}

/** One Activity row, as the focus assertions read it. */
export interface HeaderActivity {
  kind: string;
  actor: string;
  occurredAt: string;
}

/** A run written straight into a workspace, linked to nothing above it. */
export interface UnlinkedRun {
  total: number;
  passed: number;
  failed: number;
  linesPct: number;
  branchesPct: number;
  executedAt: string;
}

/**
 * Reads the gate tile off one header read.
 * @param view One header read.
 * @returns The tile's figures, label and date.
 */
export const gateTileOf = (view: WorkspaceHeaderView): GateTile => {
  return {
    total: _toNumber(view.gateTotal),
    passed: _toNumber(view.gatePassed),
    failed: _toNumber(view.gateFailed),
    linesPct: _toNumber(view.gateLinesPct),
    branchesPct: _toNumber(view.gateBranchesPct),
    executedOn:
      typeof view.gateExecutedAt === "string"
        ? view.gateExecutedAt.slice(0, 10)
        : view.gateExecutedAt,
    initiativeName: view.gateInitiativeName,
  };
};

/**
 * Reads section 1 off one header read.
 * @param view One header read.
 * @returns The current sprint's identifier, name and status.
 */
export const currentInitiativeOf = (
  view: WorkspaceHeaderView,
): CurrentInitiative => {
  return {
    id: view.currentInitiativeID,
    name: view.currentInitiativeName,
    status: view.currentInitiativeStatus,
  };
};

/**
 * Reduces a timestamp to the whole second it falls in, so a DateTime element
 * and the Timestamp column it was read from compare at the coarser precision.
 * @param stamp An ISO timestamp, or whatever the read carried instead.
 * @returns Epoch milliseconds floored to the second; the input when it is not a string.
 */
export const secondOf = (
  stamp: string | null | undefined,
): number | null | undefined => {
  if (typeof stamp !== "string") return stamp;
  return Math.floor(Date.parse(stamp) / 1000) * 1000;
};

/**
 * Lists the reason items whose target names no node of their kind on the same
 * read: a Milestone as `{slug}/{storyId}`, an Initiative by its name.
 * @param view One header read.
 * @returns The items that do not identify a node; empty when every one does.
 */
export const unresolvedReasonTargetsOf = (
  view: WorkspaceHeaderView,
): HealthReasonItem[] => {
  const initiativeNames = new Set(
    view.initiatives.map(initiative => initiative.name),
  );
  const storyReferences = new Set(
    view.initiatives.flatMap(initiative =>
      initiative.milestones.map(
        story => `${view.slug}${REFERENCE.STORY_SEPARATOR}${story.storyId}`,
      ),
    ),
  );
  return (view.healthReasons ?? []).filter(item => {
    if (item.targetKind === REASON_TARGET_KIND.INITIATIVE) {
      return !initiativeNames.has(item.target);
    }
    if (item.targetKind === REASON_TARGET_KIND.MILESTONE) {
      return !storyReferences.has(item.target);
    }
    return true;
  });
};

/**
 * Lists the distinct signals the reason walk carries, sorted, so an assertion
 * can state which kinds of evidence set the bands.
 * @param view One header read.
 * @returns The signals, each once.
 */
export const reasonSignalsOf = (view: WorkspaceHeaderView): string[] => {
  return [
    ...new Set((view.healthReasons ?? []).map(item => item.signal)),
  ].sort();
};

/**
 * Writes one Activity row straight into the log, at a chosen time, so the
 * change date's rule is tested apart from whichever write produces the row.
 * @param workspaceId The workspace the entry belongs to.
 * @param kind The Activity kind code.
 * @param occurredAt When it happened.
 * @param target What the entry is about.
 * @returns Resolves once the row is stored.
 */
export const seedActivityAt = async (
  workspaceId: string,
  kind: string,
  occurredAt: string,
  target: string,
): Promise<void> => {
  await INSERT.into(STORE_TABLES.ENTITY.Activity).entries({
    ID: randomUUID(),
    kind_code: kind,
    actor_code: ACTORS.SANDRO,
    target,
    occurredAt,
    workspace_ID: workspaceId,
  });
};

/**
 * Reads a workspace's Activity rows of one kind.
 * @param workspaceId The workspace whose log is read.
 * @param kind The Activity kind code.
 * @returns The rows, oldest first.
 */
export const readActivitiesOfKind = async (
  workspaceId: string,
  kind: string,
): Promise<HeaderActivity[]> => {
  return (await SELECT.from(STORE_TABLES.ENTITY.Activity)
    .columns("kind_code as kind", "actor_code as actor", "occurredAt")
    .where({ workspace_ID: workspaceId, kind_code: kind })
    .orderBy("occurredAt")) as HeaderActivity[];
};

/**
 * Writes a run straight into a workspace, for the fixture where another
 * workspace's newer run must stay out of this one's tile.
 * @param workspaceId The workspace the run belongs to.
 * @param run The run's figures and execution time.
 * @returns Resolves once the row is stored.
 */
export const seedUnlinkedRun = async (
  workspaceId: string,
  run: UnlinkedRun,
): Promise<void> => {
  await INSERT.into(STORE_TABLES.ENTITY.TestRun).entries({
    ID: randomUUID(),
    ...run,
    workspace_ID: workspaceId,
  });
};

/**
 * Normalises a wire number, keeping null and absence apart.
 * @param value The element as read.
 * @returns The number, or the input when it carries none.
 */
const _toNumber = (
  value: number | string | null | undefined,
): number | null | undefined => {
  if (value === null || value === undefined) return value;
  return Number(value);
};
