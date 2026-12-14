// Reads TransactionService's served contract the way $metadata states it: its
// members, the entity each action is bound to, and the annotations on a target,
// with the app's annotation files included. Call only after the server boots.

import cds from "@sap/cds";

const NAMESPACE = "TransactionService";

/** The annotations on one target, keyed by term and qualifier (`@Common.Text`, `@UI.LineItem#New`). */
export type TargetAnnotations = Record<string, unknown>;

/** One overload of an action as the CSDL lists it. */
interface ActionOverload {
  $Kind?: string;
  $IsBound?: boolean;
  $Parameter?: { $Name: string; $Type?: string; $Collection?: boolean }[];
}

/** One column of a LineItem, as an annotation record. */
interface LineItemRecord {
  $Type?: string;
  Value?: { $Path?: string } | string;
  Action?: string;
  "@HTML5.CssDefaults"?: { width?: string };
}

type ServiceSchema = Record<string, unknown> & {
  $Annotations?: Record<string, TargetAnnotations>;
};

/**
 * Compiles the served model to the JSON form of $metadata.
 * @returns The service's schema.
 */
const compileSchema = (): ServiceSchema => {
  const csdl = cds.compile.to.edm(
    cds.model as never,
    { service: NAMESPACE } as never,
  ) as unknown as Record<string, ServiceSchema>;
  return csdl[NAMESPACE];
};

/**
 * Lists which of the given names the service declares as a member.
 * @param names Unqualified member names.
 * @returns The names it declares.
 */
export const declaredMembersOf = (names: readonly string[]): string[] => {
  const schema = compileSchema();
  return names.filter(name => name in schema);
};

/**
 * Tells where an action is bound.
 * @param action The action, unqualified.
 * @returns "unbound", the unqualified entity each bound overload takes, or [] when it is not declared.
 */
export const bindingsOf = (action: string): string[] => {
  const overloads = (compileSchema()[action] ?? []) as ActionOverload[];
  return overloads.map(overload =>
    overload.$IsBound
      ? String(overload.$Parameter?.[0]?.$Type ?? "").replace(
          `${NAMESPACE}.`,
          "",
        )
      : "unbound",
  );
};

/**
 * Reads the annotations on a target.
 * @param target The target below the service, unqualified (`ImportStagingRows/duplicateDecision`).
 * @returns Its terms, empty when none are declared.
 */
export const annotationsOn = (target: string): TargetAnnotations =>
  compileSchema().$Annotations?.[`${NAMESPACE}.${target}`] ?? {};

/**
 * Reads the annotations on an action's overload bound to one entity.
 * @param action The action, unqualified.
 * @param boundTo The entity, unqualified.
 * @returns Its terms, empty when none are declared.
 */
export const boundActionAnnotationsOn = (
  action: string,
  boundTo: string,
): TargetAnnotations => annotationsOn(`${action}(${NAMESPACE}.${boundTo})`);

/**
 * Reads the codes a `String enum` type declares in the model.
 * @param typeName The type, fully qualified.
 * @returns Its codes, sorted.
 */
export const readEnumCodes = (typeName: string): string[] => {
  const model = cds.model as unknown as {
    definitions: Record<string, { enum?: Record<string, { val?: string }> }>;
  };
  return Object.entries(model.definitions[typeName]?.enum ?? {})
    .map(([key, entry]) => entry.val ?? key)
    .sort();
};

/**
 * Reads a structured type's property.
 * @param type The type, unqualified.
 * @param property The property.
 * @returns Its declaration, or null when the type or property is missing.
 */
export const typePropertyOf = (
  type: string,
  property: string,
): { $Type?: string; $Collection?: boolean } | null => {
  const declared = compileSchema()[type] as Record<string, unknown> | undefined;
  return (
    (declared?.[property] as
      { $Type?: string; $Collection?: boolean } | undefined) ?? null
  );
};

/**
 * Normalises a path annotation value, which compiles as a plain string or a `$…Path` record.
 * @param value The annotation value.
 * @returns The path text.
 */
export const pathOf = (value: unknown): string => {
  if (typeof value === "string") {
    return value;
  }
  const record = (value ?? {}) as Record<string, unknown>;
  return String(
    record.$Path ??
      record.$NavigationPropertyPath ??
      record.$PropertyPath ??
      "",
  );
};

/**
 * Reads the paths of one member of a SideEffects record.
 * @param sideEffects The SideEffects annotation value.
 * @param member The member (`TargetEntities`, `TargetProperties`, `SourceProperties`).
 * @returns Its paths.
 */
export const sideEffectPathsOf = (
  sideEffects: unknown,
  member: string,
): string[] =>
  (
    ((sideEffects ?? {}) as Record<string, unknown>)[member] as
      unknown[] | undefined
  )?.map(pathOf) ?? [];

/**
 * Reads a LineItem's columns: a field's value path or an action's unqualified name.
 * @param target The entity, unqualified.
 * @param qualifier The LineItem's qualifier.
 * @returns The columns in order.
 */
export const lineItemColumnsOf = (
  target: string,
  qualifier: string,
): string[] =>
  lineItemOf(target, qualifier).map(record =>
    record.Action
      ? (record.Action.split(".").pop() ?? "")
      : pathOf(record.Value),
  );

/**
 * Sums a LineItem's declared column widths, in percent.
 * @param target The entity, unqualified.
 * @param qualifier The LineItem's qualifier.
 * @returns The total, or NaN when a column declares no percentage width.
 */
export const lineItemWidthTotalOf = (
  target: string,
  qualifier: string,
): number =>
  lineItemOf(target, qualifier).reduce(
    (total, record) =>
      total +
      Number.parseFloat(String(record["@HTML5.CssDefaults"]?.width ?? "NaN")),
    0,
  );

/**
 * Reads a LineItem's records.
 * @param target The entity, unqualified.
 * @param qualifier The LineItem's qualifier.
 * @returns Its records, empty when it is not declared.
 */
const lineItemOf = (target: string, qualifier: string): LineItemRecord[] =>
  (annotationsOn(target)[`@UI.LineItem#${qualifier}`] as
    LineItemRecord[] | undefined) ?? [];
