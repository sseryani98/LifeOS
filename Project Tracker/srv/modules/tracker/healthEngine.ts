import { CODES } from "../shared/constants.js";
import { MessagingUtility } from "../shared/messagingUtility.js";

import { HEALTH } from "./constants.js";
import { DisplayValues } from "./displayValues.js";
import type {
  HealthDefectFact,
  HealthFacts,
  HealthMilestoneFact,
  HealthNode,
  HealthReasonLine,
  HealthSignal,
  HealthLeaf,
  HealthTaskFact,
  HealthTree,
  WorkspaceHealth,
} from "./types.js";

/**
 * Derives the health of every story, every sprint and the workspace from
 * defects, stages, runs and activity alone — never from a stored or derived
 * status — and lays out the reason walk that explains each band. It writes
 * nothing; the caller's clock is the only input that changes with no write.
 */
export class HealthEngine {
  /**
   * Bands every node, builds the workspace's reason walk, and adds the
   * header's one-line summary of what set its band.
   * @param facts The workspace's rows, runs newest first.
   * @param now The instant stalls are judged at; read at call time by default.
   * @returns The evaluation and its summary, null when Healthy.
   */
  static evaluate(facts: HealthFacts, now: Date = new Date()): WorkspaceHealth {
    const tree = HealthEngine._buildWorkspaceTree(facts, now);
    return {
      band: tree.workspace.band,
      reasons: HealthEngine._buildWalk(tree.workspace, 0),
      initiativeBands: tree.initiativeBands,
      milestoneBands: tree.milestoneBands,
      summary: HealthEngine._formatSummary(tree.workspace),
    };
  }

  /**
   * Builds the banded tree: sprints by position descending, each holding its
   * stories by story identifier, every band recorded as it is computed.
   * @param facts The workspace's rows.
   * @param now The instant stalls are judged at.
   * @returns The workspace node and every sprint's and story's band.
   */
  private static _buildWorkspaceTree(
    facts: HealthFacts,
    now: Date,
  ): HealthTree {
    const openDefects = facts.defects.filter(
      defect => defect.status_code === CODES.DEFECT_STATUS.OPEN,
    );
    const milestoneBands: Record<string, string> = {};
    const initiativeBands: Record<string, string> = {};
    const initiatives = [...facts.initiatives].sort(
      (left, right) => right.position - left.position,
    );
    const children = initiatives.map(initiative => {
      const stories = facts.milestones
        .filter(story => story.initiative_ID === initiative.ID)
        .sort((left, right) =>
          HealthEngine._sortByText(left.storyId, right.storyId),
        )
        .map(story => {
          const node = HealthEngine._buildMilestoneNode(
            facts,
            story,
            openDefects,
            now,
          );
          milestoneBands[story.ID] = node.band;
          return node;
        });
      const node = HealthEngine._buildNode(
        HEALTH.TARGET_KIND.INITIATIVE,
        initiative.name,
        HealthEngine._buildDefectSignals(
          openDefects.filter(defect => defect.initiative_ID === initiative.ID),
        ),
        stories,
      );
      initiativeBands[initiative.ID] = node.band;
      return node;
    });
    return {
      workspace: HealthEngine._buildNode("", facts.slug, [], children),
      initiativeBands,
      milestoneBands,
    };
  }

  /**
   * Bands a story from its own rows: its Open defects, its live run's
   * failures, and its stalled blocking stages.
   * @param facts The workspace's rows.
   * @param story The story.
   * @param openDefects Every Open defect of the workspace.
   * @param now The instant stalls are judged at.
   * @returns The story's node.
   */
  private static _buildMilestoneNode(
    facts: HealthFacts,
    story: HealthMilestoneFact,
    openDefects: HealthDefectFact[],
    now: Date,
  ): HealthNode {
    const tasks = facts.tasks.filter(task => task.milestone_ID === story.ID);
    const signals = [
      ...HealthEngine._buildDefectSignals(
        openDefects.filter(defect => defect.milestone_ID === story.ID),
      ),
      ...HealthEngine._buildGateSignals(facts, tasks),
      ...HealthEngine._buildStallSignals(facts, tasks, story.storyId, now),
    ];
    return HealthEngine._buildNode(
      HEALTH.TARGET_KIND.MILESTONE,
      DisplayValues.toStoryReference({ ...story, workspaceSlug: facts.slug }),
      signals,
      [],
    );
  }

  /**
   * Turns Open defects into signals, worst severity first and then by identifier.
   * @param defects The Open defects linked to one node.
   * @returns One signal per defect.
   */
  private static _buildDefectSignals(
    defects: HealthDefectFact[],
  ): HealthSignal[] {
    const rankOf = (defect: HealthDefectFact): number =>
      HEALTH.SEVERITY_ORDER.indexOf(defect.severity_code);
    return [...defects]
      .sort(
        (left, right) =>
          rankOf(left) - rankOf(right) ||
          HealthEngine._sortByText(left.ID, right.ID),
      )
      .map(defect => ({
        signal: HEALTH.SIGNAL.OPEN_DEFECT,
        band: HEALTH.STRUGGLING_SEVERITIES.includes(defect.severity_code)
          ? HEALTH.BAND.STRUGGLING
          : HEALTH.BAND.NEEDS_ATTENTION,
        detail: MessagingUtility.getText(HEALTH.MESSAGE.OPEN_DEFECT, [
          defect.severity_code,
          defect.title,
        ]),
        severity: defect.severity_code,
      }));
  }

  /**
   * Signals a story's most recent stage-linked run when it failed anything and
   * the story still holds an open blocking stage. Coverage is never read.
   * @param facts The workspace's rows, runs newest first.
   * @param tasks The story's stages.
   * @returns The gate signal, or none.
   */
  private static _buildGateSignals(
    facts: HealthFacts,
    tasks: HealthTaskFact[],
  ): HealthSignal[] {
    const live = tasks.some(
      task =>
        HEALTH.BLOCKING_KINDS.includes(task.stepKind) &&
        task.status_code !== CODES.TASK_STATUS.COMPLETE,
    );
    const latest = facts.testRuns.find(run =>
      tasks.some(task => task.ID === run.task_ID),
    );
    if (!live || !latest || latest.failed <= 0) return [];
    const stage = tasks.find(
      task => task.ID === latest.task_ID,
    ) as HealthTaskFact;
    return [
      {
        signal: HEALTH.SIGNAL.GATE_FAILED,
        band: HEALTH.BAND.STRUGGLING,
        detail: MessagingUtility.getText(HEALTH.MESSAGE.GATE_FAILED, [
          String(latest.failed),
          stage.step_code,
        ]),
      },
    ];
  }

  /**
   * Signals each running blocking stage whose latest activity is older than
   * the threshold. A stage with no activity at all carries no evidence of age.
   * @param facts The workspace's rows.
   * @param tasks The story's stages.
   * @param storyId The story's identifier.
   * @param now The instant stalls are judged at.
   * @returns One signal per stalled stage.
   */
  private static _buildStallSignals(
    facts: HealthFacts,
    tasks: HealthTaskFact[],
    storyId: string,
    now: Date,
  ): HealthSignal[] {
    const signals: HealthSignal[] = [];
    for (const task of tasks) {
      if (task.status_code !== CODES.TASK_STATUS.IN_PROGRESS) continue;
      if (!HEALTH.BLOCKING_KINDS.includes(task.stepKind)) continue;
      const stage = { ...task, workspaceSlug: facts.slug, storyId };
      const target = DisplayValues.toStageTarget(stage);
      const stamps = facts.activities
        .filter(activity => activity.target === target)
        .map(activity => Date.parse(activity.occurredAt));
      if (stamps.length === 0) continue;
      const quietMs = now.getTime() - Math.max(...stamps);
      if (quietMs <= HEALTH.STALL_THRESHOLD_DAYS * HEALTH.DAY_MS) continue;
      signals.push({
        signal: HEALTH.SIGNAL.STALLED,
        band: HEALTH.BAND.NEEDS_ATTENTION,
        detail: MessagingUtility.getText(HEALTH.MESSAGE.STALLED, [
          task.step_code,
          String(Math.floor(quietMs / HEALTH.DAY_MS)),
          String(HEALTH.STALL_THRESHOLD_DAYS),
        ]),
        stepCode: task.step_code,
      });
    }
    return signals;
  }

  /**
   * Bands a node as the worst of its own signals and its children's bands.
   * @param targetKind What kind of node it is.
   * @param target How a reason line names it.
   * @param signals Its own signals.
   * @param children Its banded children, in walk order.
   * @returns The node.
   */
  private static _buildNode(
    targetKind: string,
    target: string,
    signals: HealthSignal[],
    children: HealthNode[],
  ): HealthNode {
    const band = [...signals, ...children].reduce<string>(
      (worst, entry) =>
        HEALTH.RANK[entry.band] > HEALTH.RANK[worst] ? entry.band : worst,
      HEALTH.BAND.HEALTHY,
    );
    return { targetKind, target, band, signals, children };
  }

  /**
   * Lays out a node's walk: only the signals and children at its own band set
   * it, so only those are listed, each child followed by its own lines.
   * @param node The node.
   * @param depth The depth its own lines sit at.
   * @returns The node's lines; none for a Healthy node.
   */
  private static _buildWalk(
    node: HealthNode,
    depth: number,
  ): HealthReasonLine[] {
    if (node.band === HEALTH.BAND.HEALTHY) return [];
    const own = node.signals
      .filter(signal => signal.band === node.band)
      .map(signal => ({
        depth,
        signal: signal.signal,
        band: signal.band,
        targetKind: node.targetKind,
        target: node.target,
        detail: signal.detail,
      }));
    const below = node.children
      .filter(child => child.band === node.band)
      .flatMap(child => {
        const lines = HealthEngine._buildWalk(child, depth + 1);
        return [
          {
            depth,
            signal: HEALTH.SIGNAL.CHILD_BAND,
            band: child.band,
            targetKind: child.targetKind,
            target: child.target,
            detail: HealthEngine._formatSummary(child) ?? "",
          },
          ...lines,
        ];
      });
    return [...own, ...below];
  }

  /**
   * Lists the signals that set a node's band, down through every child that
   * set it, each with the node it sits on.
   * @param node The node.
   * @returns The setting signals, in walk order.
   */
  private static _listSettingSignals(node: HealthNode): HealthLeaf[] {
    if (node.band === HEALTH.BAND.HEALTHY) return [];
    return [
      ...node.signals
        .filter(signal => signal.band === node.band)
        .map(signal => ({ target: node.target, signal })),
      ...node.children
        .filter(child => child.band === node.band)
        .flatMap(child => HealthEngine._listSettingSignals(child)),
    ];
  }

  /**
   * States what set a node's band in one line: per node, its open defects as
   * a count per severity, a failing gate run, or its stalled stages.
   * @param node The node.
   * @returns The line, or null for a Healthy node.
   */
  private static _formatSummary(node: HealthNode): string | null {
    const byTarget = new Map<string, HealthSignal[]>();
    for (const leaf of HealthEngine._listSettingSignals(node)) {
      byTarget.set(leaf.target, [
        ...(byTarget.get(leaf.target) ?? []),
        leaf.signal,
      ]);
    }
    if (byTarget.size === 0) return null;
    const clauses = [...byTarget].flatMap(([target, signals]) =>
      HealthEngine._buildClauses(target, signals),
    );
    return HealthEngine._formatWithinCap(clauses.join("; "));
  }

  /**
   * States one node's setting signals as summary clauses.
   * @param target The node the signals sit on.
   * @param signals Its setting signals.
   * @returns One clause per kind of signal it carries.
   */
  private static _buildClauses(
    target: string,
    signals: HealthSignal[],
  ): string[] {
    const ofKind = (kind: string): HealthSignal[] =>
      signals.filter(entry => entry.signal === kind);
    const defects = ofKind(HEALTH.SIGNAL.OPEN_DEFECT);
    const stalled = ofKind(HEALTH.SIGNAL.STALLED);
    const clauses: string[] = [];
    if (defects.length > 0) {
      const counts = HEALTH.SEVERITY_ORDER.map(severity => ({
        severity,
        count: defects.filter(entry => entry.severity === severity).length,
      }))
        .filter(entry => entry.count > 0)
        .map(entry => `${entry.count} ${entry.severity}`)
        .join(", ");
      clauses.push(
        defects.length === 1
          ? MessagingUtility.getText(HEALTH.MESSAGE.SUMMARY_DEFECT, [
              target,
              counts,
            ])
          : MessagingUtility.getText(HEALTH.MESSAGE.SUMMARY_DEFECTS, [
              String(defects.length),
              target,
              counts,
            ]),
      );
    }
    if (ofKind(HEALTH.SIGNAL.GATE_FAILED).length > 0) {
      clauses.push(
        MessagingUtility.getText(HEALTH.MESSAGE.SUMMARY_GATE, [target]),
      );
    }
    if (stalled.length > 0) {
      clauses.push(
        MessagingUtility.getText(HEALTH.MESSAGE.SUMMARY_STALLED, [
          stalled.map(entry => entry.stepCode).join(", "),
          target,
        ]),
      );
    }
    return clauses;
  }

  /**
   * Holds a summary line to the length its element declares.
   * @param line The line.
   * @returns The line, cut with an ellipsis when too long.
   */
  private static _formatWithinCap(line: string): string {
    if (line.length <= HEALTH.LINE_MAX_LENGTH) return line;
    return `${line.slice(0, HEALTH.LINE_MAX_LENGTH - 1)}…`;
  }

  /**
   * Orders two codes by their characters, the same on every host.
   * @param left One code.
   * @param right The other.
   * @returns Negative, zero or positive.
   */
  private static _sortByText(left: string, right: string): number {
    if (left === right) return 0;
    return left < right ? -1 : 1;
  }
}
