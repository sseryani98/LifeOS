import cds from "@sap/cds";

import { clearWorld, setChainStates } from "../../../shared/support/seedWorld.js";
import { STAGE } from "../data/chainStates.js";
import { BACKLOG_STORY_ID } from "../data/migrationStories.js";
import { SECTION_NAV } from "../data/nextActionWorld.js";
import { SERVICE_NAMESPACE, TABLE_PAGE_SIZE } from "../data/projectViewMacros.js";
import {
  BACKLOG_SPREAD_COMPLETIONS,
  PLANNED_BACKEND_STORY_ID,
  PLANNED_SPREAD_COMPLETIONS,
} from "../data/projectViewSections.js";
import { CHAIN_PATH, STORIES_NAV } from "../data/queueAndChainTables.js";

import { readEntity } from "./odataHarness.js";
import { readMilestoneIdOf, readStagesOf } from "./readChain.js";
import type { CompletedRow, QueueRow } from "./readNextAction.js";
import { readSectionPage, type SectionPage } from "./readSections.js";
import { seedCandidateWorld } from "./seedCandidateWorld.js";
import {
  entityAnnotationsOf,
  propertyAnnotationsOf,
  sortOrderOf,
  type SortKey,
  type TargetAnnotations,
} from "./serviceAnnotations.js";
import { orderByOf, readTableRows } from "./tableReads.js";

/** What a table built from one entity's annotations declares. */
export interface TableDeclaration {
  /** The default sort its PresentationVariant names, null when none. */
  sort: SortKey[] | null;
  /** The value path of every column, in LineItem order. */
  columns: string[];
  /** The criticality path of every column that colours itself, keyed by its value path. */
  criticalityOf: Record<string, string>;
}

/** What an entity set lets a table offer or refuse. */
export interface TableRestrictions {
  offersCreate: boolean;
  offersDelete: boolean;
  nonSortable: string[];
  nonFilterable: string[];
}

/** One row of a chain table, reduced to what the colour assertions compare. */
export interface ColouredRow {
  step_code: string;
  statusCriticality: unknown;
  kindCriticality?: unknown;
}

/** One queue row as the table reads it, its colours included. */
export interface PlacedQueueRow extends QueueRow {
  statusCriticality: unknown;
  kindCriticality: unknown;
}

/** One annotation record path, in either of the two shapes CSDL writes it. */
type PathValue = string | { $Path?: string; $PropertyPath?: string };

/** One DataField of a LineItem or FieldGroup. */
interface DataField {
  Value?: PathValue;
  Criticality?: PathValue;
}

/** A PresentationVariant record, as far as a table reads it. */
interface PresentationVariant {
  SortOrder?: unknown[];
  Visualizations?: string[];
}

/**
 * Names the entity a navigation property lands on, read from the CSDL rather
 * than assumed, so a spec holds whichever target the builder chose.
 * @param entity The entity carrying the navigation, unqualified.
 * @param nav The navigation property.
 * @returns The target entity, unqualified, or null when no such navigation exists.
 */
export const navigationTargetOf = (entity: string, nav: string): string | null => {
  const csdl = cds.compile.to.edm(cds.model as never, {
    service: SERVICE_NAMESPACE,
  } as never) as unknown as Record<string, Record<string, Record<string, unknown>>>;
  const type = csdl[SERVICE_NAMESPACE][entity]?.[nav] as { $Type?: string } | undefined;
  return type?.$Type ? type.$Type.replace(`${SERVICE_NAMESPACE}.`, "") : null;
};

/**
 * Reads the table an entity's annotations declare: the PresentationVariant a
 * `metaPath` points at, preferring one that carries a sort, and the LineItem it
 * visualises.
 * @param entity The entity the table reads, unqualified.
 * @returns The table's sort, columns and colours.
 */
export const tableDeclarationOf = (entity: string): TableDeclaration => {
  const annotations = entityAnnotationsOf(entity);
  const variants = Object.keys(annotations).filter(term =>
    term.startsWith("@UI.PresentationVariant"),
  );
  const chosen =
    variants.find(term => (annotations[term] as PresentationVariant).SortOrder) ??
    variants[0];
  const qualifier = chosen?.split("#")[1];
  const visualised =
    (annotations[chosen] as PresentationVariant | undefined)?.Visualizations?.[0] ??
    "@UI.LineItem";
  const fields = (annotations[visualised] ?? []) as DataField[];
  return {
    sort: chosen ? sortOrderOf(annotations, qualifier) : null,
    columns: fields.map(field => _pathOf(field.Value)),
    criticalityOf: Object.fromEntries(
      fields
        .filter(field => field.Criticality !== undefined)
        .map(field => [_pathOf(field.Value), _pathOf(field.Criticality)]),
    ),
  };
};

/**
 * Lists every sort any PresentationVariant on an entity declares, so a
 * handler-ordered table can be shown to declare none at all.
 * @param entity The entity, unqualified.
 * @returns One entry per variant, null where the variant declares no sort.
 */
export const allVariantSortsOf = (entity: string): (SortKey[] | null)[] => {
  const annotations = entityAnnotationsOf(entity);
  return Object.keys(annotations)
    .filter(term => term.startsWith("@UI.PresentationVariant"))
    .map(term => sortOrderOf(annotations, term.split("#")[1]));
};

/**
 * Reads what an entity set lets a table offer. Create and Delete count as
 * hidden whether the capability is refused or the UI term hides the button.
 * @param entity The entity, unqualified.
 * @returns The create and delete offers and the refused sort and filter columns.
 */
export const tableRestrictionsOf = (entity: string): TableRestrictions => {
  const annotations = entityAnnotationsOf(entity);
  const insert = annotations["@Capabilities.InsertRestrictions"] as
    | { Insertable?: boolean }
    | undefined;
  const remove = annotations["@Capabilities.DeleteRestrictions"] as
    | { Deletable?: boolean }
    | undefined;
  const sort = annotations["@Capabilities.SortRestrictions"] as
    | { NonSortableProperties?: PathValue[] }
    | undefined;
  const filter = annotations["@Capabilities.FilterRestrictions"] as
    | { NonFilterableProperties?: PathValue[] }
    | undefined;
  return {
    offersCreate:
      insert?.Insertable !== false && annotations["@UI.CreateHidden"] !== true,
    offersDelete:
      remove?.Deletable !== false && annotations["@UI.DeleteHidden"] !== true,
    nonSortable: (sort?.NonSortableProperties ?? []).map(_pathOf),
    nonFilterable: (filter?.NonFilterableProperties ?? []).map(_pathOf),
  };
};

/**
 * Names the entities whose tables would still offer Create or Delete.
 * @param entities The entities the tables read, unqualified.
 * @returns The ones offering either, empty when none does.
 */
export const tablesOfferingWritesOf = (entities: readonly string[]): string[] => {
  return entities.filter(entity => {
    const restrictions = tableRestrictionsOf(entity);
    return restrictions.offersCreate || restrictions.offersDelete;
  });
};

/**
 * Lists the named properties that are not hidden from the reader.
 * @param entity The entity, unqualified.
 * @param properties The properties that must be hidden.
 * @returns The ones that are not, empty when all are.
 */
export const visiblePropertiesOf = (
  entity: string,
  properties: readonly string[],
): string[] => {
  return properties.filter(
    property => propertyAnnotationsOf(entity, property)["@UI.Hidden"] !== true,
  );
};

/**
 * Reads the display-text path each named code column declares.
 * @param entity The entity, unqualified.
 * @param properties The code columns.
 * @returns Each column's `@Common.Text` path, null when it declares none.
 */
export const codeTextsOf = (
  entity: string,
  properties: readonly string[],
): Record<string, string | null> => {
  return Object.fromEntries(
    properties.map(property => {
      const text = propertyAnnotationsOf(entity, property)["@Common.Text"] as
        | PathValue
        | undefined;
      return [property, text === undefined ? null : _pathOf(text)];
    }),
  );
};

/**
 * Lists the value paths of every FieldGroup an entity declares, one list per
 * group, whatever its qualifier.
 * @param entity The entity, unqualified.
 * @returns The groups' fields, in declared order.
 */
export const fieldGroupsOf = (entity: string): string[][] => {
  const annotations: TargetAnnotations = entityAnnotationsOf(entity);
  return Object.keys(annotations)
    .filter(term => term.startsWith("@UI.FieldGroup"))
    .map(term =>
      ((annotations[term] as { Data?: DataField[] }).Data ?? []).map(field =>
        _pathOf(field.Value),
      ),
    );
};

/**
 * Reads the Stories table off the view row, in its declared default sort.
 * @param workspaceId The workspace whose stories are listed.
 * @param sort The sort the table sends.
 * @returns Each row as the table renders it, in read order.
 */
export const readStoryRows = async (
  workspaceId: string,
  sort: readonly SortKey[],
): Promise<Record<string, unknown>[]> => {
  const rows = await readTableRows<Record<string, unknown>>(
    `${CHAIN_PATH.PROJECT_VIEW}(${workspaceId})/${STORIES_NAV}`,
    sort,
  );
  return rows.map(row => ({
    story: row.story,
    description: row.description,
    fricewType_code: row.fricewType_code,
    sprintName: row.sprintName,
    status: row.status,
    statusCriticality: row.statusCriticality,
  }));
};

/**
 * Reads the queue table off the view row.
 * @param workspaceId The workspace whose queue is read.
 * @param sort A user sort, or null for the table's default read.
 * @returns The rows in the order the service returned them.
 */
export const readQueueRows = async (
  workspaceId: string,
  sort: readonly SortKey[] | null,
): Promise<PlacedQueueRow[]> => {
  return readTableRows<PlacedQueueRow>(
    `${CHAIN_PATH.PROJECT_VIEW}(${workspaceId})/taskQueue`,
    sort,
  );
};

/**
 * Seeds the candidate world with seven stage completions spread over two
 * stories, two more than the recently completed section shows.
 * @param service The connected tracker service the plan verb writes through.
 * @returns The workspace the completions belong to.
 */
export const seedSpreadCompletions = async (service: cds.Service): Promise<string> => {
  await clearWorld();
  const world = await seedCandidateWorld(service);
  await setChainStates(world.storyIds[BACKLOG_STORY_ID], BACKLOG_SPREAD_COMPLETIONS);
  await setChainStates(
    await readMilestoneIdOf(world.workspaceId, PLANNED_BACKEND_STORY_ID),
    PLANNED_SPREAD_COMPLETIONS,
  );
  return world.workspaceId;
};

/**
 * Reads the recently completed table on its own counted, paged request, as the
 * page's building block does, with the reader's sort when one was picked.
 * @param workspaceId The workspace whose section is read.
 * @param sort The reader's sort, or null for none.
 * @returns The rows in the order the service returned them, and the count it gave.
 */
export const readSortedCompletions = async (
  workspaceId: string,
  sort: readonly SortKey[] | null,
): Promise<SectionPage<CompletedRow>> => {
  const options = [
    sort ? `$orderby=${orderByOf(sort)}` : "",
    "$count=true",
    `$top=${TABLE_PAGE_SIZE}`,
  ].filter(part => part !== "");
  return readSectionPage<CompletedRow>(
    workspaceId,
    SECTION_NAV.COMPLETIONS,
    `?${options.join("&")}`,
  );
};

/**
 * Reads the Tasks table of one story, in its declared default sort.
 * @param milestoneId The selected story.
 * @param sort The sort the table sends.
 * @returns The rows in read order.
 */
export const readTaskRows = async (
  milestoneId: string,
  sort: readonly SortKey[],
): Promise<ColouredRow[]> => {
  return readTableRows<ColouredRow>(
    `${CHAIN_PATH.MILESTONES}(${milestoneId})/tasks`,
    sort,
  );
};

/**
 * Reads the Subtasks table of one stage, in its declared default sort.
 * @param taskId The stage the steps hang off.
 * @param sort The sort the table sends.
 * @returns The rows in read order.
 */
export const readSubtaskRows = async (
  taskId: string,
  sort: readonly SortKey[],
): Promise<ColouredRow[]> => {
  return readTableRows<ColouredRow>(
    `${CHAIN_PATH.TASKS}(${taskId})/subtasks`,
    sort,
  );
};

/**
 * Keys each row's colours by its code, so one assertion states every row.
 * @param rows Chain or queue rows.
 * @param codeOf Reads the row's step code.
 * @param fields The criticality columns the table colours from.
 * @returns The named criticality columns per code.
 */
export const criticalityByCodeOf = <Row extends object>(
  rows: Row[],
  codeOf: (row: Row) => string,
  fields: readonly string[],
): Record<string, Record<string, unknown>> => {
  return Object.fromEntries(
    rows.map(row => [
      codeOf(row),
      Object.fromEntries(
        fields.map(field => [field, (row as Record<string, unknown>)[field]]),
      ),
    ]),
  );
};

/**
 * Reads the stage count the chain header shows, as its form binds it.
 * @param milestoneId The story.
 * @returns The count the service filled, undefined when it filled none.
 */
export const readTaskCountOf = async (milestoneId: string): Promise<unknown> => {
  const row = await readEntity(
    `${CHAIN_PATH.MILESTONES}(${milestoneId})?$select=ID,taskCount`,
  );
  return row.taskCount;
};

/**
 * Resolves the build stage of a story, which the Subtasks table binds to.
 * @param milestoneId The story.
 * @returns The stage's identifier.
 */
export const readBuildTaskIdOf = async (milestoneId: string): Promise<string> => {
  const stages = await readStagesOf(milestoneId);
  return (stages.find(stage => stage.stepCode === STAGE.BUILD) as { ID: string }).ID;
};

/**
 * Flattens a CSDL path value to its path.
 * @param value The record value, a bare string or a `$Path`/`$PropertyPath` record.
 * @returns The path, empty when there is none.
 */
const _pathOf = (value: PathValue | undefined): string => {
  if (value === undefined) return "";
  if (typeof value === "string") return value;
  return value.$Path ?? value.$PropertyPath ?? "";
};
