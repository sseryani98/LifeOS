import {
  entityAnnotationsOf,
  propertyAnnotationsOf,
  sortOrderOf,
  type SortKey,
  type TargetAnnotations,
} from "./serviceAnnotations.js";

/** A path-valued annotation record, as JSON CSDL writes one. */
interface PathValue {
  $Path?: string;
  $PropertyPath?: string;
}

/** One DataField or DataPoint record, reduced to the two paths a status needs. */
interface CriticalityRecord {
  Value?: PathValue;
  Criticality?: PathValue;
}

/** What a table may offer besides reading, each true when the annotations hide it. */
export interface WriteOffers {
  createHidden: boolean;
  deleteHidden: boolean;
}

/** The columns a table's personalization must refuse. */
export interface RestrictedColumns {
  nonSortable: string[];
  nonFilterable: string[];
}

/**
 * Finds the Criticality path of the DataPoint whose Value is one property,
 * whatever qualifier it carries. Throws when there is none, so a missing
 * declaration fails under its own name rather than as an unknown column.
 * @param entity The entity name, unqualified.
 * @param valueProperty The property the DataPoint renders.
 * @returns The property the criticality is read from.
 */
export const dataPointCriticalityOf = (
  entity: string,
  valueProperty: string,
): string => {
  const records = _termValuesOf(entityAnnotationsOf(entity), "@UI.DataPoint");
  return _criticalityPathIn(
    records as CriticalityRecord[],
    valueProperty,
    `${entity} @UI.DataPoint`,
  );
};

/**
 * Finds the Criticality path of the LineItem column whose Value is one
 * property, whatever qualifier the LineItem carries. Throws when there is none.
 * @param entity The entity name, unqualified.
 * @param valueProperty The property the column renders.
 * @returns The property the criticality is read from.
 */
export const lineItemCriticalityOf = (
  entity: string,
  valueProperty: string,
): string => {
  return _criticalityPathIn(
    _lineItemRecordsOf(entity),
    valueProperty,
    `${entity} @UI.LineItem`,
  );
};

/**
 * Lists every Criticality path any LineItem column of the entity reads.
 * @param entity The entity name, unqualified.
 * @returns The criticality properties, in declared order.
 */
export const lineItemCriticalityPathsOf = (entity: string): string[] => {
  return _lineItemRecordsOf(entity)
    .map(record => record.Criticality?.$Path)
    .filter((path): path is string => typeof path === "string");
};

/**
 * Lists the fields of the FieldGroup that holds one property, sorted, so a
 * form can be found by a field it must carry whatever its qualifier is.
 * @param entity The entity name, unqualified.
 * @param anchor A property the wanted FieldGroup holds.
 * @returns The group's value paths, sorted; empty when no group holds the anchor.
 */
export const fieldGroupHolding = (entity: string, anchor: string): string[] => {
  const groups = _termValuesOf(entityAnnotationsOf(entity), "@UI.FieldGroup") as {
    Data?: CriticalityRecord[];
  }[];
  const paths = groups.map(group =>
    (group.Data ?? [])
      .map(record => record.Value?.$Path)
      .filter((path): path is string => typeof path === "string"),
  );
  return [...(paths.find(group => group.includes(anchor)) ?? [])].sort();
};

/**
 * Lists the sort of every PresentationVariant the entity declares, any
 * qualifier, since a table's metaPath may name any one of them.
 * @param entity The entity name, unqualified.
 * @returns One sort per variant that declares one.
 */
export const declaredSortsOf = (entity: string): SortKey[][] => {
  const annotations = entityAnnotationsOf(entity);
  return Object.keys(annotations)
    .filter(term => term.startsWith("@UI.PresentationVariant"))
    .map(term => {
      const qualifier = term.split("#")[1];
      return sortOrderOf(annotations, qualifier);
    })
    .filter((sort): sort is SortKey[] => sort !== null);
};

/**
 * Reads the columns the entity refuses to sort and to filter on.
 * @param entity The entity name, unqualified.
 * @returns Both lists, empty when nothing is restricted.
 */
export const restrictedColumnsOf = (entity: string): RestrictedColumns => {
  const annotations = entityAnnotationsOf(entity);
  const sort = annotations["@Capabilities.SortRestrictions"] as
    | { NonSortableProperties?: (string | PathValue)[] }
    | undefined;
  const filter = annotations["@Capabilities.FilterRestrictions"] as
    | { NonFilterableProperties?: (string | PathValue)[] }
    | undefined;
  return {
    nonSortable: _propertyNamesOf(sort?.NonSortableProperties),
    nonFilterable: _propertyNamesOf(filter?.NonFilterableProperties),
  };
};

/**
 * Reads whether the entity hides Create and Delete, by either form an
 * annotation can take: a capability restriction or the UI's hidden flag.
 * @param entity The entity name, unqualified.
 * @returns Whether each offer is hidden.
 */
export const writeOffersOf = (entity: string): WriteOffers => {
  const annotations = entityAnnotationsOf(entity);
  const insert = annotations["@Capabilities.InsertRestrictions"] as
    | { Insertable?: boolean }
    | undefined;
  const remove = annotations["@Capabilities.DeleteRestrictions"] as
    | { Deletable?: boolean }
    | undefined;
  return {
    createHidden:
      insert?.Insertable === false || annotations["@UI.CreateHidden"] === true,
    deleteHidden:
      remove?.Deletable === false || annotations["@UI.DeleteHidden"] === true,
  };
};

/**
 * Reads one term on one property.
 * @param entity The entity name, unqualified.
 * @param property The property name.
 * @param term The term, `@` included (`@UI.Hidden`).
 * @returns The term's value, undefined when it is not declared.
 */
export const propertyTermOf = (
  entity: string,
  property: string,
  term: string,
): unknown => {
  return propertyAnnotationsOf(entity, property)[term];
};

/**
 * Lists the properties among those given that are not declared hidden.
 * @param entity The entity name, unqualified.
 * @param properties The properties that must be hidden.
 * @returns The ones that are not; empty when every one is.
 */
export const unhiddenPropertiesOf = (
  entity: string,
  properties: readonly string[],
): string[] => {
  return properties.filter(
    property => propertyAnnotationsOf(entity, property)["@UI.Hidden"] !== true,
  );
};

/**
 * Reads the display text a code column declares, on the column or on the
 * association it belongs to.
 * @param entity The entity name, unqualified.
 * @param column The foreign-key column (`severity_code`).
 * @param association The association the column belongs to (`severity`).
 * @returns The text path, or null when none is declared.
 */
export const codeTextPathOf = (
  entity: string,
  column: string,
  association: string,
): string | null => {
  const text = (propertyAnnotationsOf(entity, column)["@Common.Text"] ??
    propertyAnnotationsOf(entity, association)["@Common.Text"]) as
    | PathValue
    | string
    | undefined;
  if (text === undefined) return null;
  return typeof text === "string" ? text : (text.$Path ?? null);
};

/**
 * Collects the values of every qualified or unqualified variant of one term.
 * @param annotations The target's terms.
 * @param term The bare term, no qualifier.
 * @returns Each variant's value.
 */
const _termValuesOf = (
  annotations: TargetAnnotations,
  term: string,
): unknown[] => {
  return Object.entries(annotations)
    .filter(([key]) => key === term || key.startsWith(`${term}#`))
    .map(([, value]) => value);
};

/**
 * Flattens every LineItem the entity declares into its column records.
 * @param entity The entity name, unqualified.
 * @returns The columns, in declared order.
 */
const _lineItemRecordsOf = (entity: string): CriticalityRecord[] => {
  return (_termValuesOf(entityAnnotationsOf(entity), "@UI.LineItem") as
    CriticalityRecord[][]).flat();
};

/**
 * Finds the record rendering one property and returns its Criticality path.
 * @param records The candidate records.
 * @param valueProperty The rendered property.
 * @param where Where the records came from, for the failure message.
 * @returns The criticality property.
 */
const _criticalityPathIn = (
  records: CriticalityRecord[],
  valueProperty: string,
  where: string,
): string => {
  const path = records.find(record => record.Value?.$Path === valueProperty)
    ?.Criticality?.$Path;
  if (!path) {
    throw new Error(`No ${where} over ${valueProperty} carries a Criticality path`);
  }
  return path;
};

/**
 * Normalises a restriction's property list, path records or plain names.
 * @param entries The declared entries.
 * @returns The property names.
 */
const _propertyNamesOf = (entries: (string | PathValue)[] | undefined): string[] => {
  return (entries ?? []).map(entry =>
    typeof entry === "string" ? entry : String(entry.$PropertyPath ?? entry.$Path),
  );
};
