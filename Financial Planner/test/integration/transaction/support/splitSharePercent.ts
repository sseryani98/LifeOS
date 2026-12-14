// Reads My Share's declaration off TransactionService's compiled CSDL, the
// document $metadata is served from, so the spec asserts the contract the
// object page and the Split dialog bind to without parsing XML.

import cds from "@sap/cds";

import { SHARE_PERCENT_SURFACE } from "../data/splitSharePercent.js";

/** The numeric facets one CSDL member declares. */
export interface DecimalFacets {
  type: string | null;
  precision: number | null;
  scale: number | null;
}

/** My Share's facets at each surface the share crosses. */
export interface SharePercentDeclarations {
  splitProperty: DecimalFacets;
  actionParameter: DecimalFacets;
  splitResult: DecimalFacets;
  splitSuggestion: DecimalFacets;
}

interface CsdlMember {
  $Name?: string;
  $Type?: string;
  $Precision?: number;
  $Scale?: number;
}

interface CsdlFieldGroup {
  Data?: { Value?: { $Path?: string } }[];
}

interface CsdlService {
  $Annotations?: Record<string, Record<string, CsdlFieldGroup | undefined>>;
  [member: string]: unknown;
}

/**
 * Compiles TransactionService to JSON CSDL.
 * @returns The service's CSDL namespace object.
 */
const compileTransactionService = (): CsdlService => {
  const csdl = cds.compile.to.edm(
    cds.model as never,
    {
      service: SHARE_PERCENT_SURFACE.SERVICE,
    } as never,
  ) as unknown as Record<string, CsdlService>;
  return csdl[SHARE_PERCENT_SURFACE.SERVICE];
};

/**
 * Reduces a CSDL member to the facets a decimal declares.
 * @param member The compiled property or parameter, if present.
 * @returns Its type, precision and scale, null where absent.
 */
const facetsOf = (member: CsdlMember | undefined): DecimalFacets => ({
  type: member?.$Type ?? null,
  precision: member?.$Precision ?? null,
  scale: member?.$Scale ?? null,
});

/**
 * Reads one property of a compiled structured type.
 * @param service The compiled service.
 * @param typeName The entity or complex type's local name.
 * @returns The property's compiled member, if present.
 */
const sharePropertyOf = (
  service: CsdlService,
  typeName: string,
): CsdlMember | undefined => {
  const type = service[typeName] as Record<string, CsdlMember> | undefined;
  return type?.[SHARE_PERCENT_SURFACE.PROPERTY];
};

/**
 * Reads My Share's type, precision and scale on the split entity, the Split
 * action's parameter, the action's result and the recurring suggestion.
 * @returns The facets at each surface.
 */
export const readSharePercentDeclarations = (): SharePercentDeclarations => {
  const service = compileTransactionService();
  const overloads = service[SHARE_PERCENT_SURFACE.SPLIT_ACTION] as
    { $Parameter?: CsdlMember[] }[] | undefined;
  const parameter = overloads?.[0]?.$Parameter?.find(
    candidate => candidate.$Name === SHARE_PERCENT_SURFACE.PROPERTY,
  );
  return {
    splitProperty: facetsOf(
      sharePropertyOf(service, SHARE_PERCENT_SURFACE.SPLITS_ENTITY),
    ),
    actionParameter: facetsOf(parameter),
    splitResult: facetsOf(
      sharePropertyOf(service, SHARE_PERCENT_SURFACE.SPLIT_RESULT),
    ),
    splitSuggestion: facetsOf(
      sharePropertyOf(service, SHARE_PERCENT_SURFACE.SPLIT_SUGGESTION),
    ),
  };
};

/**
 * Reads the property paths of the Split section's form, in render order.
 * @returns The Value path of each FieldGroup #General entry.
 */
export const readSplitSectionFieldPaths = (): (string | null)[] => {
  const service = compileTransactionService();
  const group =
    service.$Annotations?.[SHARE_PERCENT_SURFACE.SPLITS_TARGET]?.[
      SHARE_PERCENT_SURFACE.FIELD_GROUP
    ];
  return (group?.Data ?? []).map(record => record.Value?.$Path ?? null);
};
