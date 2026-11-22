import { HEALTH } from "./constants.js";
import { HealthDataService } from "./healthDataService.js";
import { HealthEngine } from "./healthEngine.js";
import { TrackerMapper } from "./trackerMapper.js";
import type {
  ExpandedInitiativeRow,
  HealthQuery,
  MilestoneRow,
  ProjectViewRow,
  WorkspaceHealth,
} from "./types.js";

/**
 * Fills health on every read that carries it — the project view, a sprint, a
 * story — from the one engine the project_view verb also answers through, so
 * the page and the agent can never see different bands. Nothing here writes.
 */
export class WorkspaceHealthService {
  private readonly data: HealthDataService;

  /** Wires the layer with its own data access. */
  constructor() {
    this.data = new HealthDataService();
  }

  /**
   * Fills each sprint's band on a sprint read, and its expanded stories' too.
   * A read that did not ask for the band is left alone.
   * @param rows The sprint rows a read returned.
   * @param query The read's query.
   */
  async applyInitiativeHealth(
    rows: ExpandedInitiativeRow[],
    query: HealthQuery,
  ): Promise<void> {
    if (rows.length === 0 || !this._isHealthRequested(query)) return;
    const byOwner = await this._evaluateOwners(
      await this.data.readInitiativeWorkspaces(rows.map(row => row.ID)),
    );
    for (const row of rows) {
      const health = this._readHealthOf(byOwner, row.ID);
      row.health = health.initiativeBands[row.ID];
      for (const story of TrackerMapper.listExpandedMilestones([
        { initiatives: [row] },
      ])) {
        story.health = health.milestoneBands[story.ID];
      }
    }
  }

  /**
   * Fills each story's band on a story read. A read that did not ask for the
   * band — the verbs' narrow reads — is left alone and pays nothing for it.
   * @param rows The story rows a read returned.
   * @param query The read's query.
   */
  async applyMilestoneHealth(
    rows: MilestoneRow[],
    query: HealthQuery,
  ): Promise<void> {
    if (rows.length === 0 || !this._isHealthRequested(query)) return;
    const byOwner = await this._evaluateOwners(
      await this.data.readMilestoneWorkspaces(rows.map(row => row.ID)),
    );
    for (const row of rows) {
      row.health = this._readHealthOf(byOwner, row.ID).milestoneBands[row.ID];
    }
  }

  /**
   * Fills the workspace band, its summary and its reason walk on a project-view
   * read, and every expanded sprint's and story's band.
   * @param rows The project-view rows a read returned.
   */
  async applyProjectViewHealth(rows: ProjectViewRow[]): Promise<void> {
    for (const row of rows) {
      const health = await this.evaluateWorkspace(String(row.ID));
      row.health = health.band;
      row.healthSummary = health.summary;
      row.healthReasons = health.reasons;
      for (const initiative of TrackerMapper.listExpandedInitiatives([row])) {
        initiative.health = health.initiativeBands[initiative.ID];
      }
      for (const story of TrackerMapper.listExpandedMilestones([row])) {
        story.health = health.milestoneBands[story.ID];
      }
    }
  }

  /**
   * Evaluates one workspace against the clock as it reads now.
   * @param workspaceId The workspace wanted.
   * @returns Its health, walk and summary.
   */
  async evaluateWorkspace(workspaceId: string): Promise<WorkspaceHealth> {
    return HealthEngine.evaluate(
      await this.data.readHealthFacts(workspaceId),
      new Date(),
    );
  }

  /**
   * Evaluates each workspace the rows belong to once, however many rows it owns.
   * @param owners Each row's identifier with its workspace.
   * @returns Each row's workspace health, by row identifier.
   */
  private async _evaluateOwners(
    owners: { ID: string; workspaceId: string }[],
  ): Promise<Map<string, WorkspaceHealth>> {
    const evaluated = new Map<string, WorkspaceHealth>();
    for (const workspaceId of new Set(owners.map(owner => owner.workspaceId))) {
      evaluated.set(workspaceId, await this.evaluateWorkspace(workspaceId));
    }
    return new Map(
      owners.map(owner => [
        owner.ID,
        evaluated.get(owner.workspaceId) as WorkspaceHealth,
      ]),
    );
  }

  /**
   * Tells whether a read asked for the band by name, as an OData read does.
   * @param query The read's query.
   * @returns True when the band is among its columns.
   */
  private _isHealthRequested(query: HealthQuery): boolean {
    return (
      query.SELECT?.columns?.some(
        column => (column as { ref?: string[] }).ref?.[0] === HEALTH.COLUMN,
      ) === true
    );
  }

  /**
   * Picks the workspace health a row belongs to.
   * @param byOwner Each row's workspace health, by row identifier.
   * @param rowId The row.
   * @returns Its workspace's health.
   */
  private _readHealthOf(
    byOwner: Map<string, WorkspaceHealth>,
    rowId: string,
  ): WorkspaceHealth {
    return byOwner.get(rowId) as WorkspaceHealth;
  }
}
