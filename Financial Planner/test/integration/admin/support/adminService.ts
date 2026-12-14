// Support for the AdminService integration test: draft create/activate request
// helpers plus the fixture seed. Kept out of the test file so each test body
// reads as arrange-act-assert rather than draft plumbing.

import {
  AMEX_COBALT,
  AMEX_COBALT_DEC2025_OFFER,
  AMEX_COBALT_INSTANCE,
} from "../../../shared/data/cards.js";
import {
  GROCERIES_ALLOCATION_CURRENT,
  DINING_ALLOCATION_CURRENT,
} from "../../../shared/data/budget.js";
import {
  GUARDED_ACCOUNT,
  GUARDED_CONNECTION,
  SYNC_STATUS_CONNECTIONS,
} from "../data/admin.js";

import cds from "@sap/cds";

const SERVICE = "/service/adminSvcs";

type GetFn = <TResponse>(url: string) => Promise<TResponse>;

/** A connection's stored status code beside the criticality the status column colours by. */
export interface SyncStatusRow {
  lastSyncStatus: string | undefined;
  lastSyncStatusCriticality: number | null | undefined;
}

/** One SyncStatusTypes code-list row. */
export interface SyncStatusTypeRow {
  code: string;
  name: string;
}

/** One connections-table LineItem record: its value, criticality path and width; null when unset. */
export interface LineItemColumn {
  value: string | null;
  criticality: string | null;
  width: string | null;
}

interface CsdlLineItemRecord {
  Value?: { $Path?: string };
  Criticality?: { $Path?: string };
  "@HTML5.CssDefaults"?: { width?: string };
}

interface CsdlAnnotationBlock {
  "@UI.LineItem"?: CsdlLineItemRecord[];
  "@Capabilities.InsertRestrictions"?: { Insertable?: boolean };
  "@Capabilities.UpdateRestrictions"?: { Updatable?: boolean };
}

type CsdlDocument = Record<
  string,
  { $Annotations?: Record<string, CsdlAnnotationBlock> }
>;

/** What an entity set's capabilities let a client do; true where no restriction is declared. */
export interface EntitySetCapabilities {
  insertable: boolean;
  updatable: boolean;
}

interface DraftResponse {
  status: number;
  data: { ID: string };
}

type PostFn = (
  url: string,
  data: Record<string, unknown>,
) => Promise<DraftResponse>;

export interface DraftHelpers {
  createViaDraft: (
    entity: string,
    data: Record<string, unknown>,
  ) => Promise<DraftResponse>;
  createViaDraftExpectError: (
    entity: string,
    data: Record<string, unknown>,
  ) => Promise<DraftResponse | { status: number }>;
}

/** Binds the draft create/activate helpers to a cds.test POST handle. */
export const buildDraftHelpers = (post: PostFn): DraftHelpers => {
  /** Creates a draft, applies data, and activates it. Returns the active entity. */
  const createViaDraft = async (
    entity: string,
    data: Record<string, unknown>,
  ): Promise<DraftResponse> => {
    const draft = await post(`${SERVICE}/${entity}`, data);
    const id = draft.data.ID;
    return post(
      `${SERVICE}/${entity}(ID=${id},IsActiveEntity=false)/AdminService.draftActivate`,
      {},
    );
  };

  /** Creates a draft, applies data, and attempts activation. Returns the error or activated entity. */
  const createViaDraftExpectError = async (
    entity: string,
    data: Record<string, unknown>,
  ): Promise<DraftResponse | { status: number }> => {
    const draft = await post(`${SERVICE}/${entity}`, data);
    const id = draft.data.ID;
    return post(
      `${SERVICE}/${entity}(ID=${id},IsActiveEntity=false)/AdminService.draftActivate`,
      {},
    ).catch((error: { status: number }) => error);
  };

  return { createViaDraft, createViaDraftExpectError };
};

/** Seeds the card + budget fixture world not covered by db/data/*.csv. */
export const seedAdmin = async (): Promise<void> => {
  // Reference data is already seeded from db/data/*.csv by cds.deploy.
  // Only insert entities that have no CSV seed files.
  await INSERT.into("com.financialplanner.MarketCard").entries([AMEX_COBALT]);
  await INSERT.into("com.financialplanner.Offer").entries([
    AMEX_COBALT_DEC2025_OFFER,
  ]);
  await INSERT.into("com.financialplanner.CardInstance").entries([
    AMEX_COBALT_INSTANCE,
  ]);
  await INSERT.into("com.financialplanner.BudgetAllocation").entries([
    GROCERIES_ALLOCATION_CURRENT,
    DINING_ALLOCATION_CURRENT,
  ]);
};

/** Seeds one Provider Connection per sync status. */
export const seedSyncStatusConnections = async (): Promise<void> => {
  await INSERT.into("com.financialplanner.ProviderConnection").entries([
    ...SYNC_STATUS_CONNECTIONS,
  ]);
};

/** Reads a connection's status code and criticality as the connections table requests them. */
export const readSyncStatusRow = async (
  get: GetFn,
  connectionId: string,
): Promise<SyncStatusRow> => {
  const response = await get<{ data: SyncStatusRow }>(
    `${SERVICE}/ProviderConnections(${connectionId})` +
      "?$select=lastSyncStatus,lastSyncStatusCriticality",
  );
  return {
    lastSyncStatus: response.data.lastSyncStatus,
    lastSyncStatusCriticality: response.data.lastSyncStatusCriticality,
  };
};

/** Reads a connection's status label through its code-list association, as the Status cell does. */
export const readSyncStatusLabel = async (
  get: GetFn,
  connectionId: string,
): Promise<string | undefined> => {
  const response = await get<{ data: { lastSyncStatusType?: { name?: string } } }>(
    `${SERVICE}/ProviderConnections(${connectionId})` +
      "?$select=lastSyncStatus&$expand=lastSyncStatusType($select=name)",
  );
  return response.data.lastSyncStatusType?.name;
};

/** Reads every SyncStatusTypes row, ordered by code. */
export const readSyncStatusTypes = async (
  get: GetFn,
): Promise<SyncStatusTypeRow[]> => {
  const response = await get<{ data: { value: SyncStatusTypeRow[] } }>(
    `${SERVICE}/SyncStatusTypes?$select=code,name&$orderby=code`,
  );
  return response.data.value.map(row => ({ code: row.code, name: row.name }));
};

/** Reads the codes the LastSyncStatus enum declares, the values the sync engine may store, sorted. */
export const readLastSyncStatusEnumCodes = (): string[] => {
  const model = cds.model as unknown as {
    definitions: Record<string, { enum: Record<string, { val?: string }> }>;
  };
  return Object.entries(model.definitions["com.financialplanner.LastSyncStatus"].enum)
    .map(([key, entry]) => entry.val ?? key)
    .sort();
};

/** Reads the $metadata annotations block one AdminService target carries, empty when it has none. */
export const readAdminAnnotationBlock = async (
  get: GetFn,
  target: string,
): Promise<string> => {
  const response = await get<{ data: string }>(`${SERVICE}/$metadata`);
  const metadata = response.data;
  const start = metadata.indexOf(`<Annotations Target="${target}">`);
  if (start < 0) {
    return "";
  }
  return metadata.slice(start, metadata.indexOf("</Annotations>", start));
};

/** Reads a target's UI.LineItem from AdminService's compiled CSDL, the document $metadata is served from. */
export const readAdminLineItem = (target: string): LineItemColumn[] => {
  const csdl = cds.compile.to.edm(cds.model as never, {
    service: "AdminService",
  } as never) as unknown as CsdlDocument;
  const records = csdl.AdminService?.$Annotations?.[target]?.["@UI.LineItem"] ?? [];
  return records.map(record => ({
    value: record.Value?.$Path ?? null,
    criticality: record.Criticality?.$Path ?? null,
    width: record["@HTML5.CssDefaults"]?.width ?? null,
  }));
};

/** Reads an AdminService entity set's insert and update capabilities from the compiled CSDL. */
export const readAdminEntitySetCapabilities = (
  target: string,
): EntitySetCapabilities => {
  const csdl = cds.compile.to.edm(cds.model as never, {
    service: "AdminService",
  } as never) as unknown as CsdlDocument;
  const block = csdl.AdminService?.$Annotations?.[target] ?? {};
  return {
    insertable: block["@Capabilities.InsertRestrictions"]?.Insertable ?? true,
    updatable: block["@Capabilities.UpdateRestrictions"]?.Updatable ?? true,
  };
};

/** Seeds the connection the field-guard tests write to, plus one account mapped under it. */
export const seedGuardedConnection = async (): Promise<void> => {
  await INSERT.into("com.financialplanner.ProviderConnection").entries([
    GUARDED_CONNECTION,
  ]);
  await INSERT.into("com.financialplanner.ProviderAccount").entries([
    GUARDED_ACCOUNT,
  ]);
};

/** Reads every connection through AdminService's collection, as the connections table requests it. */
export const readConnectionCollection = async (
  get: GetFn,
): Promise<Record<string, unknown>[]> => {
  const response = await get<{ data: { value: Record<string, unknown>[] } }>(
    `${SERVICE}/ProviderConnections`,
  );
  return response.data.value;
};

/** Reads an account with its parent connection expanded, as the account page reaches the connection. */
export const readAccountConnectionPayload = async (
  get: GetFn,
  accountId: string,
): Promise<Record<string, unknown>> => {
  const response = await get<{
    data: { providerConnection: Record<string, unknown> };
  }>(`${SERVICE}/ProviderAccounts(${accountId})?$expand=providerConnection`);
  return response.data.providerConnection;
};

/** Reads one connection through AdminService exactly as a client receives it. */
export const readConnectionPayload = async (
  get: GetFn,
  connectionId: string,
): Promise<Record<string, unknown>> => {
  const response = await get<{ data: Record<string, unknown> }>(
    `${SERVICE}/ProviderConnections(${connectionId})`,
  );
  return response.data;
};

/** POSTs a new connection through AdminService and returns the HTTP status it is answered with. */
export const postConnectionStatus = async (
  post: PostFn,
  data: Record<string, unknown>,
): Promise<number> => {
  const response = await post(`${SERVICE}/ProviderConnections`, data).catch(
    (error: { status: number }) => error,
  );
  return response.status;
};
