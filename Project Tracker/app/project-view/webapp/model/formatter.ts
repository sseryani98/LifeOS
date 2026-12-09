import I18n from "com/lifeos/shared/I18n";
import ChainStorySelector from "com/lifeos/projecttracker/projectview/model/ChainStorySelector";
import {
  ACTOR_ORIGIN,
  CHAIN,
  DEFECT_NUMBER,
  DEFECT_SEVERITY,
  DEFECT_STATUS,
  GATE_COLOR,
  HEALTH_BAND,
  INITIATIVE_STATUS,
  STEP_KIND,
  TASK_STATUS,
  TIER,
} from "com/lifeos/projecttracker/projectview/model/constants";
import type ManagedObject from "sap/ui/base/ManagedObject";
import DateFormat from "sap/ui/core/format/DateFormat";

/**
 * Text formatters read i18n through the control: bind them in the view as
 * `formatter.formatXxxText.bind($control)`, or the lookup fails.
 */
export default {
  /**
   * Icon per actor kind, so human and machine differ without colour.
   * @param actorKind The row's actor's kind code, never the event kind.
   * @returns The icon URI.
   */
  formatActorIcon(actorKind: string): string {
    return actorKind === ACTOR_ORIGIN.HUMAN_KIND
      ? ACTOR_ORIGIN.ICON.HUMAN
      : ACTOR_ORIGIN.ICON.MACHINE;
  },

  /**
   * Only a human row is highlighted.
   * @param actorKind The row's actor's kind code, never the event kind.
   * @returns The value state.
   */
  formatActorState(actorKind: string): string {
    return actorKind === ACTOR_ORIGIN.HUMAN_KIND
      ? ACTOR_ORIGIN.STATE.HUMAN
      : ACTOR_ORIGIN.STATE.MACHINE;
  },

  /**
   * Reads the actor, never the event kind: one kind has human and agent
   * writers, so the kind would misfile one of them.
   * @param actorKind The row's actor's kind code, never the event kind.
   * @returns The label.
   */
  formatActorText(this: ManagedObject, actorKind: string): string {
    return I18n.getText(
      this,
      actorKind === ACTOR_ORIGIN.HUMAN_KIND
        ? ACTOR_ORIGIN.TEXT_KEY.HUMAN
        : ACTOR_ORIGIN.TEXT_KEY.MACHINE,
    );
  },

  /**
   * Story first, in the form the chain is selected by, so the Scope link
   * opens it. Else the sprint, else the workspace.
   * @param slug The workspace slug.
   * @param storyId The linked story's ID, if any.
   * @param initiativeName The linked sprint's name, if any.
   * @returns The scope.
   */
  formatDefectScope(
    slug: string,
    storyId: string | null,
    initiativeName: string | null,
  ): string {
    if (storyId) return ChainStorySelector.formatStoryReference(slug, storyId);
    return initiativeName ?? slug;
  },

  /**
   * Stored bare, padded only here to match the planner's log.
   * @param value The stored number, absent when a read left it out.
   * @returns The display form, or "" for no number.
   */
  formatDefectNumber(value: number | null | undefined): string {
    if (typeof value !== "number") return "";
    return (
      DEFECT_NUMBER.PREFIX +
      String(value).padStart(DEFECT_NUMBER.DIGITS, DEFECT_NUMBER.PAD)
    );
  },

  /**
   * Icon per tier, so severity reads without colour.
   * @param severity The severity code.
   * @returns The icon URI, or "" for a code no tier holds.
   */
  formatDefectSeverityIcon(severity: string | null): string {
    return DEFECT_SEVERITY.ICON[String(severity)] ?? "";
  },

  /**
   * Maps a Defect severity to its tier's value state.
   * @param severity The severity code.
   * @returns The value state; neutral for a code no tier holds.
   */
  formatDefectSeverityState(severity: string | null): string {
    return DEFECT_SEVERITY.STATE[String(severity)] ?? "None";
  },

  /**
   * Severity label; an unknown code borrows no tier's word.
   * @param severity The severity code.
   * @returns The label, or "" for a code no tier holds.
   */
  formatDefectSeverityText(this: ManagedObject, severity: string | null): string {
    return I18n.getText(this, DEFECT_SEVERITY.TEXT_KEY[String(severity)] ?? "");
  },

  /**
   * Maps a Defect status to its icon, so the status reads without colour.
   * @param status The status code.
   * @returns The icon URI, or "" for none.
   */
  formatDefectStatusIcon(status: string | null): string {
    return DEFECT_STATUS.ICON[String(status)] ?? "";
  },

  /**
   * Maps a Defect status to its value state; only Open is highlighted.
   * @param status The status code.
   * @returns The value state.
   */
  formatDefectStatusState(status: string | null): string {
    return DEFECT_STATUS.STATE[String(status)] ?? "None";
  },

  /**
   * Maps a Defect status to its label; an unknown code reads as neither status.
   * @param status The status code.
   * @returns The label, or "" for an unknown code.
   */
  formatDefectStatusText(this: ManagedObject, status: string | null): string {
    return I18n.getText(this, DEFECT_STATUS.TEXT_KEY[String(status)] ?? "");
  },

  /**
   * Says so when no rationale was recorded, or the blank looks like a field
   * the page failed to load.
   * @param rationale The decision's rationale, null when the source had none.
   * @returns The rationale, or the not-recorded text.
   */
  formatRationaleText(this: ManagedObject, rationale: string | null): string {
    return rationale ?? I18n.getText(this, CHAIN.RATIONALE_NOT_RECORDED);
  },

  /**
   * Names the sprint a run describes and the day it ran, so an old run never
   * reads as today's.
   * @param initiativeName The sprint the run describes.
   * @param executedAt When the run executed.
   * @returns The tile's subheader.
   */
  formatGateSubheader(
    this: ManagedObject,
    initiativeName: string,
    executedAt: string,
  ): string {
    // The tile is hidden with no run, but its binding still formats.
    if (!executedAt) return "";
    return I18n.getText(this, "gateTileSubheader", [
      initiativeName,
      DateFormat.getDateInstance().format(new Date(executedAt)),
    ]);
  },

  /**
   * Colours the gate tile's failure figure: any failure is the gate failing.
   * @param failed How many tests the run failed.
   * @returns The tile's value colour.
   */
  formatGateValueColor(failed: number): string {
    return failed > 0 ? GATE_COLOR.ERROR : GATE_COLOR.GOOD;
  },

  /**
   * Maps a health band to its icon, so the band reads without colour too.
   * @param band The health band code.
   * @returns The icon URI, or "" before the band is read.
   */
  formatHealthIcon(band: string): string {
    return HEALTH_BAND.ICON[band] ?? "";
  },

  /**
   * Lays the reason walk out one line per item, each indented by its depth so
   * the chain reads from the workspace down to the row that set it.
   * @param reasons The walk, in order.
   * @returns The walk as text; empty for a Healthy workspace.
   */
  formatHealthReasons(
    reasons: { depth: number; target: string; detail: string }[] | null,
  ): string {
    return (reasons ?? [])
      .map(
        item =>
          `${HEALTH_BAND.INDENT.repeat(item.depth)}${item.target} — ${item.detail}`,
      )
      .join("\n");
  },

  /**
   * Maps a health band to its value state.
   * @param band The health band code.
   * @returns The value state.
   */
  formatHealthState(band: string): string {
    return HEALTH_BAND.STATE[band] ?? "None";
  },

  /**
   * Maps a health band to its label.
   * @param band The health band code.
   * @returns The label, or "" before the band is read.
   */
  formatHealthText(this: ManagedObject, band: string): string {
    return I18n.getText(this, HEALTH_BAND.TEXT_KEY[band] ?? "");
  },

  /**
   * States the completion warning, naming every story still holding open work.
   * @param stories The stories' qualified references.
   * @returns The warning.
   */
  formatIncompleteWorkText(this: ManagedObject, stories: string[]): string {
    // Flattened, so a list the read has not delivered yet names nothing.
    return I18n.getText(this, "incompleteWorkWarning", [
      [stories].flat().join(", "),
    ]);
  },

  /**
   * Maps a sprint status to its icon; no sprint carries none.
   * @param status The sprint status code.
   * @returns The icon URI.
   */
  formatInitiativeStatusIcon(status: string | null): string {
    return INITIATIVE_STATUS.ICON[String(status)] ?? "";
  },

  /**
   * Maps a sprint status to its value state; no sprint carries none.
   * @param status The sprint status code.
   * @returns The value state.
   */
  formatInitiativeStatusState(status: string | null): string {
    return INITIATIVE_STATUS.STATE[String(status)] ?? "None";
  },

  /**
   * Maps a sprint status to its label; with no current sprint none is invented.
   * @param status The sprint status code.
   * @returns The label.
   */
  formatInitiativeStatusText(
    this: ManagedObject,
    status: string | null,
  ): string {
    return I18n.getText(
      this,
      INITIATIVE_STATUS.TEXT_KEY[String(status)] ?? "currentInitiativeNone",
    );
  },

  /**
   * Maps a step kind to its icon; only Recommended carries one.
   * @param kind The step kind code.
   * @returns The icon URI, or "" for none.
   */
  formatKindIcon(kind: string): string {
    return STEP_KIND.ICON[kind] ?? "";
  },

  /**
   * Maps a step kind to its value state; only Recommended is highlighted.
   * @param kind The step kind code.
   * @returns The value state.
   */
  formatKindState(kind: string): string {
    return STEP_KIND.STATE[kind] ?? "None";
  },

  /**
   * Maps a step kind to its label, reading an unknown kind as Required.
   * @param kind The step kind code.
   * @returns The label.
   */
  formatKindText(this: ManagedObject, kind: string): string {
    return I18n.getText(this, STEP_KIND.TEXT_KEY[kind] ?? "kindRequired");
  },

  /**
   * Names a stage as the queue's Stage column does, keeping its code beside the
   * name so the card still carries it.
   * @param name The stage's name.
   * @param code The stage's code.
   * @returns The label.
   */
  formatStageText(this: ManagedObject, name: string, code: string): string {
    return I18n.getText(this, "nextActionStageText", [name, code]);
  },

  /**
   * Stage status icon; an unknown status reads as Not Started.
   * @param status The stage status code.
   * @returns The icon URI.
   */
  formatStatusIcon(status: string): string {
    return TASK_STATUS.ICON[status] ?? TASK_STATUS.ICON.notStarted;
  },

  /**
   * Maps a stage's status to its value state; Not Started is not highlighted.
   * @param status The stage status code.
   * @returns The value state.
   */
  formatStatusState(status: string): string {
    return TASK_STATUS.STATE[status] ?? "None";
  },

  /**
   * Stage status label; an unknown status reads as Not Started.
   * @param status The stage status code.
   * @returns The label.
   */
  formatStatusText(this: ManagedObject, status: string): string {
    return I18n.getText(
      this,
      TASK_STATUS.TEXT_KEY[status] ?? TASK_STATUS.TEXT_KEY.notStarted,
    );
  },

  /**
   * Maps a tier to the reason it names, reading an unknown tier as optional work.
   * @param tier The story's tier.
   * @returns The label.
   */
  formatTierText(this: ManagedObject, tier: number | null): string {
    return I18n.getText(
      this,
      TIER.TEXT_KEY[String(tier)] ?? "tierOptionalOnly",
    );
  },
};
