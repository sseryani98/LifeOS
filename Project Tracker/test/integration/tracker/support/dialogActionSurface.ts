import cds from "@sap/cds";

import { SERVICE_NAMESPACE } from "../data/projectViewMacros.js";

import { readServiceAnnotations } from "./serviceAnnotations.js";

/** One declared parameter or field, its type qualified and its length cap if any. */
export interface DeclaredMember {
  name: string;
  type: string;
  maxLength: number | null;
  collection: boolean;
}

/** A parameter or property as the service's CSDL lists it. */
interface CsdlMember {
  $Name?: string;
  $Type?: string;
  $MaxLength?: number;
  $Collection?: boolean;
}

/** The service's own schema in the CSDL. */
type ServiceSchema = Record<string, unknown>;

/**
 * Compiles the served model to the JSON form of `$metadata`, the app's
 * annotation files included. Call it after the server has booted.
 * @returns The service's schema.
 */
const _compileServiceSchema = (): ServiceSchema => {
  const csdl = cds.compile.to.edm(cds.model as never, {
    service: SERVICE_NAMESPACE,
  } as never) as unknown as Record<string, ServiceSchema>;
  return csdl[SERVICE_NAMESPACE];
};

/**
 * Normalises one CSDL member: a String leaves `$Type` out, a single value leaves `$Collection` out.
 * @param name The member's name.
 * @param member The CSDL declaration.
 * @returns The declaration in a comparable shape.
 */
const _toDeclaredMember = (name: string, member: CsdlMember): DeclaredMember => {
  return {
    name,
    type: member.$Type ?? "Edm.String",
    maxLength: member.$MaxLength ?? null,
    collection: member.$Collection === true,
  };
};

/**
 * Reads the signature of an action as bound to one entity, the binding parameter left out.
 * @param action The action name, unqualified.
 * @param boundTo The entity it is bound to, unqualified.
 * @returns Each parameter's declaration in order, or null when no such overload exists.
 */
export const readBoundSignatureOf = (
  action: string,
  boundTo: string,
): DeclaredMember[] | null => {
  const overloads = (_compileServiceSchema()[action] ?? []) as {
    $IsBound?: boolean;
    $Parameter?: CsdlMember[];
  }[];
  const bound = overloads.find(
    overload =>
      overload.$IsBound === true &&
      overload.$Parameter?.[0]?.$Type === `${SERVICE_NAMESPACE}.${boundTo}`,
  );
  if (!bound) return null;
  return (bound.$Parameter ?? [])
    .slice(1)
    .map(parameter => _toDeclaredMember(parameter.$Name ?? "", parameter));
};

/**
 * Reads the fields a complex type declares.
 * @param typeName The type name, unqualified.
 * @returns Each field's declaration in order, or null when no such type exists.
 */
export const readTypeFieldsOf = (typeName: string): DeclaredMember[] | null => {
  const declared = _compileServiceSchema()[typeName] as
    | Record<string, CsdlMember>
    | undefined;
  if (declared === undefined || Array.isArray(declared)) return null;
  return Object.entries(declared)
    .filter(([key]) => !key.startsWith("$"))
    .map(([key, member]) => _toDeclaredMember(key, member));
};

/**
 * Reads the annotations on each field of a complex type.
 * @param typeName The type name, unqualified.
 * @param fields The field names to read.
 * @returns The terms on each field, keyed by field; a field with none maps to an empty object.
 */
export const readTypeFieldAnnotationsOf = (
  typeName: string,
  fields: readonly string[],
): Record<string, Record<string, unknown>> => {
  const annotations = readServiceAnnotations();
  return Object.fromEntries(
    fields.map(field => [
      field,
      annotations[`${SERVICE_NAMESPACE}.${typeName}/${field}`] ?? {},
    ]),
  );
};

/**
 * Lists every term declared on any overload of an action, the overload itself only.
 * @param action The action name, unqualified.
 * @returns The terms across all its overloads, sorted, empty when none carries any.
 */
export const readOverloadTermsOf = (action: string): string[] => {
  const overloadTarget = new RegExp(
    `^${SERVICE_NAMESPACE}\\.${action}\\([^)]*\\)$`,
  );
  const terms = Object.entries(readServiceAnnotations())
    .filter(([target]) => overloadTarget.test(target))
    .flatMap(([, declared]) => Object.keys(declared));
  return [...new Set(terms)].sort();
};

/**
 * Lists every annotation term the service declares on any target, qualifiers kept.
 * @returns The distinct terms, sorted.
 */
export const readDeclaredTerms = (): string[] => {
  const terms = Object.values(readServiceAnnotations()).flatMap(declared =>
    Object.keys(declared),
  );
  return [...new Set(terms)].sort();
};

/**
 * Tells whether `$metadata` names a word anywhere: a member, a target or an annotation value.
 * @param word The name to look for.
 * @returns Whether any part of the service's CSDL carries it.
 */
export const metadataMentions = (word: string): boolean => {
  return JSON.stringify(_compileServiceSchema()).includes(word);
};
