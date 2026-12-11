import cds from "@sap/cds";

import {
  ENTITY_CONTAINER,
  SERVICE_NAMESPACE,
} from "../data/projectViewMacros.js";

/** The annotations on one target, keyed by term (`@UI.Hidden`, `@Common.SideEffects`). */
export type TargetAnnotations = Record<string, unknown>;

/** One key of a declared sort, as a table sends it. */
export interface SortKey {
  property: string;
  descending: boolean;
}

/** One parameter's declared type, qualified, and whether it carries a list. */
export interface ParameterType {
  type: string;
  collection: boolean;
}

/** One overload of an action, as the service's CSDL lists it. */
interface ActionOverload {
  $IsBound?: boolean;
  $Parameter?: { $Name: string; $Type?: string; $Collection?: boolean }[];
}

/** The type a CSDL parameter or property names when it leaves `$Type` out. */
const DEFAULT_TYPE = "Edm.String";

/** The service's own schema in the CSDL: its members, then its annotations. */
type ServiceSchema = Record<string, unknown> & {
  $Annotations?: Record<string, TargetAnnotations>;
};

/**
 * Compiles the served model to the JSON form of `$metadata`. Same declarations
 * the XML document carries, the app's annotation files included, but queryable
 * by target. Call it after the server has booted, or the model is not loaded.
 * @returns The service's schema.
 */
const _compileServiceSchema = (): ServiceSchema => {
  const csdl = cds.compile.to.edm(cds.model as never, {
    service: SERVICE_NAMESPACE,
  } as never) as unknown as Record<string, ServiceSchema>;
  return csdl[SERVICE_NAMESPACE];
};

/**
 * Reads every annotation the service declares, keyed by target path.
 * @returns The annotation map, empty when nothing is declared.
 */
export const readServiceAnnotations = (): Record<string, TargetAnnotations> => {
  return _compileServiceSchema().$Annotations ?? {};
};

/**
 * Reads one entity's annotations, its type's and its entity set's merged. A UI
 * term lands on the type while a capability lands on the set, and a table reads
 * both, so a spec should not have to know which one a term was put on.
 * @param entity The entity name, unqualified (`Defects`).
 * @returns The terms declared on the entity, empty when none are.
 */
export const entityAnnotationsOf = (entity: string): TargetAnnotations => {
  const annotations = readServiceAnnotations();
  return {
    ...annotations[`${SERVICE_NAMESPACE}.${entity}`],
    ...annotations[`${SERVICE_NAMESPACE}.${ENTITY_CONTAINER}/${entity}`],
  };
};

/**
 * Reads one property's annotations.
 * @param entity The entity name, unqualified.
 * @param property The property or navigation name.
 * @returns The terms declared on the property, empty when none are.
 */
export const propertyAnnotationsOf = (
  entity: string,
  property: string,
): TargetAnnotations => {
  return (
    readServiceAnnotations()[`${SERVICE_NAMESPACE}.${entity}/${property}`] ?? {}
  );
};

/**
 * Reads the annotations on one bound action's overload.
 * @param action The action or function name, unqualified (`saveFocus`).
 * @param boundTo The entity it is bound to, unqualified (`ProjectView`).
 * @returns The terms declared on that overload, empty when none are.
 */
export const boundActionAnnotationsOf = (
  action: string,
  boundTo: string,
): TargetAnnotations => {
  return readServiceAnnotations()[_boundActionTarget(action, boundTo)] ?? {};
};

/**
 * Reads the annotations on one parameter of a bound action.
 * @param action The action name, unqualified.
 * @param boundTo The entity it is bound to, unqualified.
 * @param parameter The parameter name.
 * @returns The terms declared on the parameter, empty when none are.
 */
export const actionParameterAnnotationsOf = (
  action: string,
  boundTo: string,
  parameter: string,
): TargetAnnotations => {
  return (
    readServiceAnnotations()[
      `${_boundActionTarget(action, boundTo)}/${parameter}`
    ] ?? {}
  );
};

/**
 * Lists the parameters of an action as bound to one entity, the binding
 * parameter left out. Null tells "not bound there" apart from "takes nothing".
 * @param action The action or function name, unqualified.
 * @param boundTo The entity it is bound to, unqualified.
 * @returns The parameter names in declared order, or null when no such overload exists.
 */
export const boundActionParametersOf = (
  action: string,
  boundTo: string,
): string[] | null => {
  const overloads = (_compileServiceSchema()[action] ?? []) as ActionOverload[];
  const bound = overloads.find(
    overload =>
      overload.$IsBound === true &&
      overload.$Parameter?.[0]?.$Type === `${SERVICE_NAMESPACE}.${boundTo}`,
  );
  return bound
    ? (bound.$Parameter ?? []).slice(1).map(parameter => parameter.$Name)
    : null;
};

/**
 * Reads the declared type of one parameter of a bound action.
 * @param action The action name, unqualified.
 * @param boundTo The entity it is bound to, unqualified.
 * @param parameter The parameter name.
 * @returns The qualified type and whether it is a list, or null when no such overload or parameter exists.
 */
export const boundActionParameterTypeOf = (
  action: string,
  boundTo: string,
  parameter: string,
): ParameterType | null => {
  const overloads = (_compileServiceSchema()[action] ?? []) as ActionOverload[];
  const declared = overloads
    .find(
      overload =>
        overload.$IsBound === true &&
        overload.$Parameter?.[0]?.$Type === `${SERVICE_NAMESPACE}.${boundTo}`,
    )
    ?.$Parameter?.slice(1)
    .find(entry => entry.$Name === parameter);
  return declared
    ? {
        type: declared.$Type ?? DEFAULT_TYPE,
        collection: declared.$Collection === true,
      }
    : null;
};

/**
 * Lists the kinds `$metadata` declares under one name in the service: an
 * action or function once per overload, a type or entity set once.
 * @param name The member name, unqualified (`planSprintDefaults`, `PlanSprintDefaults`).
 * @returns Each declaration's `$Kind`, empty when the name is not declared.
 */
export const serviceMemberKindsOf = (name: string): string[] => {
  const member = _compileServiceSchema()[name] as
    | { $Kind?: string }
    | { $Kind?: string }[]
    | undefined;
  if (member === undefined) return [];
  return (Array.isArray(member) ? member : [member]).map(
    declaration => declaration.$Kind ?? "",
  );
};

/**
 * Lists the properties an entity or complex type declares, navigations included.
 * @param typeName The type name, unqualified (`ProjectView`, `SprintStoryRow`).
 * @returns The property names in declared order, or null when no such type exists.
 */
export const typePropertiesOf = (typeName: string): string[] | null => {
  const declared = _compileServiceSchema()[typeName] as
    | Record<string, unknown>
    | undefined;
  if (declared === undefined || Array.isArray(declared)) return null;
  return Object.keys(declared).filter(key => !key.startsWith("$"));
};

/**
 * Reads the sort a PresentationVariant declares, in the shape a table sends it.
 * `Descending` left out means ascending, so it is normalised to false.
 * @param annotations The terms of the entity or navigation the table reads.
 * @param qualifier The variant's qualifier, when the table's metaPath names one.
 * @returns The declared sort keys, or null when no such variant or no sort is declared.
 */
export const sortOrderOf = (
  annotations: TargetAnnotations,
  qualifier?: string,
): SortKey[] | null => {
  const term = qualifier
    ? `@UI.PresentationVariant#${qualifier}`
    : "@UI.PresentationVariant";
  const variant = annotations[term] as
    | { SortOrder?: { Property: string | { $PropertyPath: string }; Descending?: boolean }[] }
    | undefined;
  if (!variant?.SortOrder) return null;
  return variant.SortOrder.map(entry => ({
    property:
      typeof entry.Property === "string"
        ? entry.Property
        : entry.Property.$PropertyPath,
    descending: entry.Descending === true,
  }));
};

/**
 * Builds the CSDL target of a bound action overload.
 * @param action The action name, unqualified.
 * @param boundTo The entity it is bound to, unqualified.
 * @returns The qualified target path.
 */
const _boundActionTarget = (action: string, boundTo: string): string => {
  return `${SERVICE_NAMESPACE}.${action}(${SERVICE_NAMESPACE}.${boundTo})`;
};
