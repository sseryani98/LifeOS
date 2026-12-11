import { NEXT_ACTION, SECTION_COUNT } from "./constants.js";
import { NextActionResolver } from "./nextActionResolver.js";
import { ProjectViewDataService } from "./projectViewDataService.js";
import { DisplayValues } from "./displayValues.js";
import { ProjectViewMapper } from "./projectViewMapper.js";
import type {
  CompletedItemList,
  CompletedItemRow,
  PriorSprintOpenItem,
  ProjectViewRow,
  QueueItemRow,
  QueuePlacement,
  SectionCountRow,
  SectionPage,
  SectionQuery,
  StageFactRow,
} from "./types.js";

/**
 * The report's sections, filled on read: the next action, the open task
 * queue in resolution order, the most recent completions, and the open
 * work of Active sprints, which the planning dialog's warning also reads. The
 * queue's first row is always the next action. Nothing here writes.
 */
export class ProjectViewService {
  private readonly data: ProjectViewDataService;
  private readonly pages = new WeakMap<object, SectionPage>();
  private readonly bareCounts = new WeakSet<object>();
  private readonly clientSorted = new WeakSet<object>();

  /** Wires the layer with its own data access. */
  constructor() {
    this.data = new ProjectViewDataService();
  }

  /**
   * Keeps the five most recent completions, chosen by recency whatever the
   * reader's sort; they stay in the reader's order when one was sent, else
   * newest first. Names each completer from its latest completion event.
   * Trims the array in place, because that array is the read's result.
   * @param rows The completed rows a read returned.
   * @param req The read, carrying any page detached from its query.
   */
  async applyCompletionDerivations(
    rows: CompletedItemList,
    req?: object,
  ): Promise<void> {
    if (rows.length === 0) return;
    if (this._isBareCount(req)) {
      this._applyCountCap(rows as unknown as SectionCountRow[]);
      return;
    }
    const stages = await this.data.readStagesByIds(rows.map(row => row.ID));
    const byId = new Map(stages.map(stage => [stage.ID, stage]));
    const targetOf = (row: CompletedItemRow): string =>
      DisplayValues.toStageTarget(byId.get(row.ID) as StageFactRow);
    const events = await this.data.readCompletionEvents(rows.map(targetOf));
    const recency = new Map<string, number>();
    const completers = new Map<string, string>();
    events.forEach((event, index) => {
      if (recency.has(event.target)) return;
      recency.set(event.target, index);
      completers.set(event.target, event.actor_code);
    });
    // completedAt is stored to the second, so two closes in one second tie;
    // the completion events keep milliseconds and break the tie.
    const newestFirst = (row: CompletedItemRow): [number, number] => [
      -Date.parse(String((byId.get(row.ID) as StageFactRow).completedAt)),
      recency.get(targetOf(row)) ?? Number.MAX_SAFE_INTEGER,
    ];
    const newest = [...rows]
      .sort((left, right) => {
        const [leftAt, leftRecency] = newestFirst(left);
        const [rightAt, rightRecency] = newestFirst(right);
        return leftAt - rightAt || leftRecency - rightRecency;
      })
      .slice(0, NEXT_ACTION.RECENT_COMPLETIONS_CAP);
    this._filterNewestCompletions(rows, newest, req);
    // A counted read counts the whole view; left as is, the table would offer
    // to load rows past the cap.
    if (rows.$count !== undefined) {
      rows.$count = Math.min(rows.$count, NEXT_ACTION.RECENT_COMPLETIONS_CAP);
    }
    this._applyPage(rows, req);
    for (const row of rows)
      row.completedBy = completers.get(targetOf(row)) ?? null;
  }

  /**
   * Fills the view's next action, the open work of its Active sprints and,
   * when expanded, its queue and recently completed sections. The next action
   * is workspace-wide; it stays null when no story holds an open stage.
   * @param rows The project-view rows a read returned.
   */
  async applyProjectViewSections(rows: ProjectViewRow[]): Promise<void> {
    for (const row of rows) {
      row.priorSprintOpenWork = await this.listPriorSprintOpenWork(
        String(row.ID),
      );
      const stages = await this.data.readStagesOfWorkspace(String(row.ID));
      const resolved = NextActionResolver.resolveAcrossStories(
        ProjectViewMapper.groupStories(stages),
      );
      if (resolved) {
        Object.assign(
          row,
          ProjectViewMapper.toNextActionFields(resolved.task, resolved.tier),
        );
      }
      if (row.taskQueue) await this.applyQueueDerivations(row.taskQueue);
      if (row.recentCompletions) {
        await this.applyCompletionDerivations(row.recentCompletions);
      }
    }
  }

  /**
   * Fills each queue row's tier and blocker and, unless the reader sent a sort,
   * orders the rows by candidate rank across stories, then chain position. Both
   * are judged against the whole chain, closed stages included, so the stages
   * are read again rather than taken from the open rows alone.
   * @param rows The queue rows a read returned.
   * @param req The read, carrying any page detached from its query.
   */
  async applyQueueDerivations(
    rows: QueueItemRow[],
    req?: object,
  ): Promise<void> {
    if (rows.length === 0 || this._isBareCount(req)) return;
    const queued = await this.data.readStagesByIds(rows.map(row => row.ID));
    const stages = await this.data.readStagesOfMilestones([
      ...new Set(queued.map(stage => stage.milestone_ID)),
    ]);
    const placements = this._computeQueuePlacements(stages);
    const placementOf = (row: QueueItemRow): QueuePlacement =>
      placements.get(row.ID) as QueuePlacement;
    for (const row of rows) {
      row.tier = placementOf(row).tier;
      row.blockerStepCode = placementOf(row).blockerStepCode;
    }
    if (!this._isClientSorted(req)) {
      rows.sort(
        (left, right) =>
          placementOf(left).rank - placementOf(right).rank ||
          placementOf(left).position - placementOf(right).position,
      );
    }
    this._applyPage(rows, req);
  }

  /**
   * Lists every story of an Active sprint still holding a stage that is not
   * Complete — the rule the header's incomplete stories use. The on-open notice
   * and the save-time warning both read this, so they are one fact.
   * @param workspaceId The workspace wanted.
   * @returns Each open story with the sprint holding it.
   */
  async listPriorSprintOpenWork(
    workspaceId: string,
  ): Promise<PriorSprintOpenItem[]> {
    return ProjectViewMapper.toPriorSprintOpenWork(
      await this.data.readOpenStagesOfActiveSprints(workspaceId),
    );
  }

  /**
   * Starts a section read: records whether it is a bare count or carries the
   * reader's sort, which the after-READ consults, then lifts its page so the
   * ranking runs over the whole section before the page is cut.
   * @param req The section read.
   * @param query The read's query.
   */
  startSectionRead(req: object, query: SectionQuery): void {
    this._classifySectionRead(req, query);
    this._detachPage(req, query);
  }

  /**
   * Clamps a bare count of the recently completed section to the cap, as the
   * counted read clamps its own.
   * @param rows The count row the read returned, clamped in place.
   */
  private _applyCountCap(rows: SectionCountRow[]): void {
    for (const row of rows) {
      row.$count = Math.min(row.$count, NEXT_ACTION.RECENT_COMPLETIONS_CAP);
    }
  }

  /**
   * Cuts the ranked rows down to the page their read asked for.
   * @param rows The ranked rows, cut in place.
   * @param req The read whose page was lifted, if any.
   */
  private _applyPage(rows: unknown[], req?: object): void {
    const page = req ? this.pages.get(req) : undefined;
    if (!page) return;
    rows.splice(0, page.skip);
    if (page.top !== undefined) rows.splice(page.top);
  }

  /**
   * Records what kind of section read this is, for the after-READ.
   * @param req The section read.
   * @param query The read's query.
   */
  private _classifySectionRead(req: object, query: SectionQuery): void {
    // A bare count has no stages to rank, so the after-READ must leave it alone.
    if (
      query.SELECT?.columns?.some(column => column.as === SECTION_COUNT.ALIAS)
    ) {
      this.bareCounts.add(req);
    }
    // Only a sort the reader sent counts; the after-READ ranks every other read.
    if (query.SELECT?.orderBy?.some(entry => !entry.implicit)) {
      this.clientSorted.add(req);
    }
  }

  /**
   * Places every stage of the candidate stories: its story's rank and tier, its
   * position, and the blocker a predecessor guard would name on it — the
   * earliest open blocking stage ahead of it in its own story, never another's.
   * @param stages Every stage of the stories the queue touches.
   * @returns Each stage's placement, by stage identifier.
   */
  private _computeQueuePlacements(
    stages: StageFactRow[],
  ): Map<string, QueuePlacement> {
    const placements = new Map<string, QueuePlacement>();
    const ranked = NextActionResolver.sortCandidates(
      ProjectViewMapper.groupStories(stages),
    );
    ranked.forEach((story, rank) => {
      const tier = NextActionResolver.deriveTier(story.tasks);
      for (const task of story.tasks) {
        const [blocker] = NextActionResolver.listOpenBlockers(
          story.tasks,
          task.stepPosition,
        );
        placements.set(task.ID, {
          rank,
          position: task.stepPosition,
          tier,
          blockerStepCode: blocker ? blocker.step_code : null,
        });
      }
    });
    return placements;
  }

  /**
   * Narrows the read's rows to the newest completions. The store already
   * ordered the whole view by the reader's sort, so filtering keeps that order.
   * @param rows The read's rows, replaced in place.
   * @param newest The most recent completions, newest first.
   * @param req The read, if any.
   */
  private _filterNewestCompletions(
    rows: CompletedItemList,
    newest: CompletedItemRow[],
    req?: object,
  ): void {
    const kept = this._isClientSorted(req)
      ? rows.filter(row => newest.includes(row))
      : newest;
    rows.splice(0, rows.length, ...kept);
  }

  /**
   * Takes a section read's page off its query, so the store returns every row.
   * @param req The section read.
   * @param query The read's query.
   */
  private _detachPage(req: object, query: SectionQuery): void {
    const limit = query.SELECT?.limit;
    if (!limit) return;
    this.pages.set(req, {
      top: limit.rows?.val,
      skip: limit.offset?.val ?? 0,
    });
    delete query.SELECT?.limit;
  }

  /**
   * Tells whether a section read asked for its count alone.
   * @param req The read, if any.
   * @returns True for a bare `$count` read.
   */
  private _isBareCount(req?: object): boolean {
    return req !== undefined && this.bareCounts.has(req);
  }

  /**
   * Tells whether a section read carries the reader's own sort.
   * @param req The read, if any.
   * @returns True when the client sent an order the store already applied.
   */
  private _isClientSorted(req?: object): boolean {
    return req !== undefined && this.clientSorted.has(req);
  }
}
