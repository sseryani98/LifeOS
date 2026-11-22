import cds from "@sap/cds";

import { REFERENCE } from "../shared/constants.js";
import { MessagingUtility } from "../shared/messagingUtility.js";

import { HEADER_FORM } from "./constants.js";
import { WorkspaceHeaderDataService } from "./workspaceHeaderDataService.js";
import { WorkspaceHeaderMapper } from "./workspaceHeaderMapper.js";
import { WorkspaceHeaderValidator } from "./workspaceHeaderValidator.js";
import type {
  CompletionFactsInput,
  NarrativeEntryInput,
  ProjectViewRow,
} from "./types.js";

/**
 * The workspace header: its sections filled on read — the current sprint, the
 * focus's change date, the gate tile — and its form's three writes, each of
 * which logs at most one Activity row, and one for every change it makes, as
 * the one human this single-user system has, in the action's own transaction.
 */
export class WorkspaceHeaderService {
  private readonly data: WorkspaceHeaderDataService;
  private readonly validator: WorkspaceHeaderValidator;

  /** Wires the layer with its own data access and validator. */
  constructor() {
    this.data = new WorkspaceHeaderDataService();
    this.validator = new WorkspaceHeaderValidator();
  }

  /**
   * Fills the header's sections on a project-view read: the current sprint and
   * the stories it still holds open work on, the focus's change date, and the
   * workspace's latest run with the sprint it describes.
   * @param rows The project-view rows a read returned.
   */
  async applyHeaderSections(rows: ProjectViewRow[]): Promise<void> {
    for (const row of rows) {
      const workspaceId = String(row.ID);
      const current = await this.data.readCurrentInitiative(workspaceId);
      Object.assign(
        row,
        WorkspaceHeaderMapper.toCurrentInitiativeFields(current),
        WorkspaceHeaderMapper.toGateFields(
          await this.data.readLatestGateRun(workspaceId),
        ),
      );
      row.currentInitiativeIncompleteStories = current
        ? await this._listIncompleteStories(current.ID)
        : [];
      row.currentFocusChangedAt = WorkspaceHeaderMapper.toDateTime(
        await this.data.readLatestFocusChangeAt(workspaceId),
      );
    }
  }

  /**
   * Makes the form's writes Sandro's: there is no authentication, and the
   * request's own user would be anonymous. Runs before the action's first
   * statement, so every row its transaction writes is stamped with it.
   */
  setFormIdentity(): void {
    (cds.context as cds.EventContext).user = new cds.User(HEADER_FORM.ACTOR);
  }

  /**
   * Refuses a workspace write whose workspace does not exist, before the write
   * can leave a log row pointing at nothing.
   * @param req The focus or narrative entry request.
   */
  async checkWorkspaceTarget(req: cds.Request): Promise<void> {
    if (!(await this.data.readWorkspaceTarget(this._readTargetKey(req)))) {
      req.reject(
        HEADER_FORM.NOT_FOUND_STATUS,
        HEADER_FORM.KEYS.WORKSPACE_NOT_FOUND,
      );
    }
  }

  /**
   * Refuses a completion of a sprint that does not exist or is already
   * Complete, or one missing a git fact.
   * @param req The completion request.
   */
  async checkCompletion(req: cds.Request): Promise<void> {
    const stored = await this.data.readInitiativeForCompletion(
      this._readTargetKey(req),
    );
    if (!stored) {
      req.reject(
        HEADER_FORM.NOT_FOUND_STATUS,
        HEADER_FORM.KEYS.INITIATIVE_NOT_FOUND,
      );
    }
    this.validator.validateCompletion(
      req,
      String(stored?.status_code),
      req.data as CompletionFactsInput,
    );
  }

  /**
   * Refuses a narrative entry outside the three human kinds, or with no text.
   * @param req The narrative entry request.
   */
  checkNarrativeEntry(req: cds.Request): void {
    this.validator.validateNarrativeEntry(req, req.data as NarrativeEntryInput);
  }

  /**
   * Writes one narrative entry against the workspace.
   * @param req The narrative entry request, already validated.
   */
  async addNarrativeEntry(req: cds.Request): Promise<void> {
    const workspaceId = this._readTargetKey(req);
    const entry = req.data as NarrativeEntryInput;
    await this.data.insertActivity(
      WorkspaceHeaderMapper.toActivityRow(
        String(entry.kind),
        String((await this.data.readWorkspaceTarget(workspaceId))?.slug),
        workspaceId,
        { text: entry.text },
      ),
    );
  }

  /**
   * Completes a sprint with its git facts. Open work warns, naming each story,
   * and never refuses: a story Done with a Recommended step open is legal, and
   * a hard stop would leave its sprint uncloseable.
   * @param req The completion request, already validated.
   * @returns The stories still holding open work.
   */
  async submitInitiativeCompletion(req: cds.Request): Promise<string[]> {
    const initiativeId = this._readTargetKey(req);
    const facts = req.data as Required<CompletionFactsInput>;
    const stored = await this.data.readInitiativeForCompletion(initiativeId);
    const { name, slug, workspaceId } = stored as NonNullable<typeof stored>;
    const stories = await this._listIncompleteStories(initiativeId);
    await this.data.updateInitiativeCompletion(
      initiativeId,
      String(facts.mergeCommit),
      String(facts.tag),
    );
    await this.data.insertActivity(
      WorkspaceHeaderMapper.toActivityRow(
        HEADER_FORM.KIND.INITIATIVE_STATUS,
        `${slug}${REFERENCE.STORY_SEPARATOR}${name}`,
        workspaceId,
        { initiativeId, mergeCommit: facts.mergeCommit, tag: facts.tag },
      ),
    );
    if (stories.length > 0) {
      req.warn({
        code: HEADER_FORM.KEYS.INCOMPLETE_WORK,
        message: MessagingUtility.getText(HEADER_FORM.KEYS.INCOMPLETE_WORK, [
          stories.join(", "),
        ]),
      });
    }
    return stories;
  }

  /**
   * Stores the workspace's focus and logs the change. An empty value is the
   * legal clear and stores null. A resend that leaves the focus as it is
   * changes nothing, so it writes nothing: the log records changes, not saves.
   * @param req The focus request.
   */
  async saveFocus(req: cds.Request): Promise<void> {
    const workspaceId = this._readTargetKey(req);
    const currentFocus = this._normalizeFocus(
      (req.data as { currentFocus?: string | null }).currentFocus,
    );
    const stored = await this.data.readWorkspaceTarget(workspaceId);
    const { slug, currentFocus: storedFocus } = stored as NonNullable<
      typeof stored
    >;
    if (this._normalizeFocus(storedFocus) === currentFocus) return;
    await this.data.updateWorkspaceFocus(workspaceId, currentFocus);
    await this.data.insertActivity(
      WorkspaceHeaderMapper.toActivityRow(
        HEADER_FORM.KIND.FOCUS_CHANGE,
        slug,
        workspaceId,
        { currentFocus },
      ),
    );
  }

  /**
   * Lists the stories of a sprint still holding a stage that is not Complete.
   * @param initiativeId The sprint.
   * @returns Each story's qualified reference, once, in identifier order.
   */
  private async _listIncompleteStories(
    initiativeId: string,
  ): Promise<string[]> {
    const stages = await this.data.readOpenStages(initiativeId);
    return [
      ...new Set(
        stages.map(
          stage =>
            `${stage.workspaceSlug}${REFERENCE.STORY_SEPARATOR}${stage.storyId}`,
        ),
      ),
    ].sort();
  }

  /**
   * Reads a focus as the store keeps it: blank is no focus at all.
   * @param value The focus sent or stored.
   * @returns The focus, or null when it is empty.
   */
  private _normalizeFocus(value: string | null | undefined): string | null {
    return value?.trim() ? value : null;
  }

  /**
   * Reads the key of the row a bound action was called on; a bound action
   * carries it as an object, never as a bare string.
   * @param req The action request.
   * @returns The row's identifier.
   */
  private _readTargetKey(req: cds.Request): string {
    return (req.params[req.params.length - 1] as { ID: string }).ID;
  }
}
