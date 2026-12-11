import { trackerServer } from "../../../shared/support/trackerHarness.js";
import { SERVICE_ROOT } from "../data/pageActions.js";

import {
  actionParameterAnnotationsOf,
  boundActionAnnotationsOf,
} from "./serviceAnnotations.js";

/** The paths one bound action's side effects refresh, split the way FE reads them. */
export interface SideEffectPaths {
  properties: string[];
  entities: string[];
}

/** One parameter of a value list, reduced to the two names that wire a pick to the field. */
export interface ValueListMapping {
  local: string;
  valueListProperty: string;
}

/** What a parameter's value list declares: where it reads from and how a pick lands. */
export interface ParameterValueList {
  collectionPath: string | null;
  fixedValues: boolean;
  mappings: ValueListMapping[];
}

/** One option a value list offers. */
export interface ValueListOption {
  code: string;
  name: string;
}

/** A path as the CSDL writes it: a bare string, or a `{ $Path }`-style record. */
type CsdlPath = string | Record<string, string>;

/**
 * Collects every path one bound action's side effects name, qualified variants
 * included, so a spec need not know whether the builder split them.
 * @param action The action name, unqualified.
 * @param boundTo The entity it is bound to, unqualified.
 * @returns The property and entity paths, each as a plain string.
 */
export const sideEffectPathsOf = (
  action: string,
  boundTo: string,
): SideEffectPaths => {
  const annotations = boundActionAnnotationsOf(action, boundTo);
  const effects = Object.entries(annotations)
    .filter(
      ([term]) =>
        term === "@Common.SideEffects" ||
        term.startsWith("@Common.SideEffects#"),
    )
    .map(
      ([, value]) =>
        value as { TargetProperties?: CsdlPath[]; TargetEntities?: CsdlPath[] },
    );
  return {
    properties: effects.flatMap(effect =>
      (effect.TargetProperties ?? []).map(_pathOf),
    ),
    entities: effects.flatMap(effect =>
      (effect.TargetEntities ?? []).map(_pathOf),
    ),
  };
};

/**
 * Reads the value list one action parameter declares.
 * @param action The action name, unqualified.
 * @param boundTo The entity it is bound to, unqualified.
 * @param parameter The parameter name.
 * @returns The collection it reads, whether it is a fixed dropdown, and its mappings.
 */
export const valueListOf = (
  action: string,
  boundTo: string,
  parameter: string,
): ParameterValueList => {
  const annotations = actionParameterAnnotationsOf(action, boundTo, parameter);
  const valueList = annotations["@Common.ValueList"] as
    | {
        CollectionPath?: string;
        Parameters?: {
          LocalDataProperty?: CsdlPath;
          ValueListProperty?: string;
        }[];
      }
    | undefined;
  return {
    collectionPath: valueList?.CollectionPath ?? null,
    fixedValues: annotations["@Common.ValueListWithFixedValues"] === true,
    mappings: (valueList?.Parameters ?? []).map(entry => ({
      local:
        entry.LocalDataProperty === undefined
          ? ""
          : _pathOf(entry.LocalDataProperty),
      valueListProperty: entry.ValueListProperty ?? "",
    })),
  };
};

/**
 * Reads every option a value list's collection offers, as the dropdown does.
 * @param collectionPath The entity set the value list names.
 * @returns Each option's code and name, sorted by code.
 */
export const readValueListOptions = async (
  collectionPath: string,
): Promise<ValueListOption[]> => {
  const response = await trackerServer.GET(`${SERVICE_ROOT}/${collectionPath}`);
  const rows = (response.data as { value: { code: string; name: string }[] })
    .value;
  return rows
    .map(row => ({ code: row.code, name: row.name }))
    .sort((left, right) => left.code.localeCompare(right.code));
};

/**
 * Reads the codes a value list's collection serves, sorted for comparison.
 * @param collectionPath The collection, as the value list names it.
 * @returns The codes served.
 */
export const readValueListCodes = async (
  collectionPath: string,
): Promise<string[]> => {
  return (await readValueListOptions(collectionPath)).map(option => option.code);
};

/**
 * Flattens one CSDL path to its string.
 * @param path The path as compiled.
 * @returns The path text.
 */
const _pathOf = (path: CsdlPath): string => {
  return typeof path === "string" ? path : (Object.values(path)[0] ?? "");
};
