// Harness for the CSV import session specs: binds the production wiring of the
// served TransactionService, drives its staging surface over OData, seeds and
// reads the store, and can make the Import Log insert fail for a rollback spec.

import cds from "@sap/cds";

import TransactionServiceImpl from "../../../../srv/transaction-service.js";

import {
  AMEX_COBALT,
  AMEX_COBALT_DEC2025_OFFER,
} from "../../../shared/data/cards.js";
import {
  NETFLIX_PATTERN,
  NO_FORMAT_MARKET_CARD,
  NO_FORMAT_OFFER,
  SCOTIA_GOLD_MARKET_CARD,
  SCOTIA_GOLD_OFFER,
  SESSION_WORLD_CARDS,
  SESSION_WORLD_VENDORS,
} from "../data/csvSessionWorld.js";

const SERVICE = "/service/transactionSvcs";
const QUALIFIER = "TransactionService";
const STORE = {
  SESSION: "com.financialplanner.ImportSession",
  FILE: "com.financialplanner.ImportSessionFile",
  ROW: "com.financialplanner.ImportStagingRow",
  TRANSACTION: "com.financialplanner.Transaction",
  IMPORT_LOG: "com.financialplanner.ImportLog",
  CARD: "com.financialplanner.CardInstance",
} as const;

/** The cds.test HTTP verbs the harness drives. */
export type HttpVerbs = Pick<
  ReturnType<typeof cds.test>,
  "GET" | "POST" | "PATCH" | "DELETE"
>;

/** One OData call's outcome, refused or not: the status, the body, and the error's code, text and target. */
export interface ODataOutcome<TData = Record<string, unknown>> {
  status: number;
  data: TData;
  code: string | null;
  message: string | null;
  target: string | null;
}

/** An uploaded file as startCsvImport takes it. */
export interface UploadFile {
  fileName: string;
  fileContent: string;
}

/** The OData callers for the staging surface. */
export interface SessionApi {
  startImport: (
    cardInstanceId: string | null,
    files: readonly UploadFile[],
  ) => Promise<ODataOutcome>;
  rowAction: (rowId: string, action: string) => Promise<ODataOutcome>;
  sessionAction: (sessionId: string, action: string) => Promise<ODataOutcome>;
  applyCategorization: (
    sourceRowId: string,
    targetRowIds: string[],
  ) => Promise<ODataOutcome>;
  patchRow: (
    rowId: string,
    changes: Record<string, unknown>,
  ) => Promise<ODataOutcome>;
  patchSession: (
    sessionId: string,
    changes: Record<string, unknown>,
  ) => Promise<ODataOutcome>;
  readSession: (sessionId: string, query?: string) => Promise<ODataOutcome>;
  readRow: (rowId: string, query?: string) => Promise<ODataOutcome>;
  readCard: (cardId: string, query?: string) => Promise<ODataOutcome>;
  readCollection: (
    path: string,
  ) => Promise<ODataOutcome<{ value: Record<string, unknown>[] }>>;
  readMetadata: () => Promise<ODataOutcome<string>>;
}

/** A staged row read from the store, with booleans and amounts normalised. */
export interface StoredRow {
  ID: string;
  session_ID: string | null;
  bucket: string;
  postedAt: string | null;
  amount: number | null;
  rawDescription: string | null;
  cardInstance_ID: string | null;
  vendor_ID: string | null;
  purchaseType_ID: string | null;
  earningCategory_ID: string | null;
  vendorUserSet: boolean | null;
  purchaseTypeUserSet: boolean | null;
  earningCategoryUserSet: boolean | null;
  suggestedVendor_ID: string | null;
  isCleared: boolean | null;
  filledBy_ID: string | null;
  priorVendorUserSet: boolean | null;
  priorPurchaseTypeUserSet: boolean | null;
  priorEarningCategoryUserSet: boolean | null;
  matchedTransaction_ID: string | null;
  duplicateDecision: string | null;
  correctedValue: string | null;
}

/** A session read from the store. */
export interface StoredSession {
  ID: string;
  state: string;
  wizardStep: number;
  importLog_ID: string | null;
}

/** A booked transaction read from the store. */
export interface StoredTransaction {
  ID: string;
  cardInstance_ID: string | null;
  source: string;
  amount: number;
  rawDescription: string;
  vendor_ID: string | null;
  purchaseType_ID: string | null;
  earningCategory_ID: string | null;
}

/** An Import Log row read from the store. */
export interface StoredImportLog {
  ID: string;
  cardInstance_ID: string;
  fileName: string;
  transactionCount: number;
  totalAmount: number;
  skippedCount: number;
}

const toFlag = (value: unknown): boolean | null =>
  value === null || value === undefined ? null : Boolean(value);

const toAmount = (value: unknown): number | null =>
  value === null || value === undefined ? null : Number(value);

/**
 * Runs one OData call and folds a refusal into the outcome instead of throwing.
 * @param call The request to send.
 * @returns The status, body and error fields.
 */
const settle = async <TData>(
  call: () => Promise<{ status: number; data: TData }>,
): Promise<ODataOutcome<TData>> => {
  try {
    const response = await call();
    return {
      status: response.status,
      data: response.data,
      code: null,
      message: null,
      target: null,
    };
  } catch (thrown: unknown) {
    const response = (
      thrown as {
        response?: {
          status: number;
          data?: {
            error?: { code?: string; message?: string; target?: string };
          };
        };
      }
    ).response;
    if (!response) {
      throw thrown;
    }
    const error = response.data?.error;
    return {
      status: response.status,
      data: response.data as TData,
      code: error?.code ?? null,
      message: error?.message ?? null,
      target: error?.target ?? null,
    };
  }
};

/**
 * Binds the served TransactionService's production wiring, which the test
 * server leaves unbound; the base init is held back since the serve ran it.
 */
export const bindTransactionService = async (): Promise<void> => {
  const srv = (await cds.connect.to(QUALIFIER)) as cds.ApplicationService;
  const baseInit = jest
    .spyOn(cds.ApplicationService.prototype, "init")
    .mockResolvedValue(undefined as never);
  try {
    await TransactionServiceImpl.prototype.init.call(srv);
  } finally {
    baseInit.mockRestore();
  }
};

/**
 * Binds the staging surface's OData callers to a cds.test handle.
 * @param http The cds.test HTTP verbs.
 * @returns One caller per operation.
 */
export const buildSessionApi = (http: HttpVerbs): SessionApi => ({
  startImport: (cardInstanceId, files) =>
    settle(() =>
      http.POST(`${SERVICE}/startCsvImport`, {
        cardInstance_ID: cardInstanceId,
        files: files.map(file => ({ ...file })),
      }),
    ),
  rowAction: (rowId, action) =>
    settle(() =>
      http.POST(
        `${SERVICE}/ImportStagingRows(${rowId})/${QUALIFIER}.${action}`,
        {},
      ),
    ),
  sessionAction: (sessionId, action) =>
    settle(() =>
      http.POST(
        `${SERVICE}/ImportSessions(${sessionId})/${QUALIFIER}.${action}`,
        {},
      ),
    ),
  applyCategorization: (sourceRowId, targetRowIds) =>
    settle(() =>
      http.POST(`${SERVICE}/applyCsvCategorization`, {
        sourceRow_ID: sourceRowId,
        targetRow_IDs: targetRowIds,
      }),
    ),
  patchRow: (rowId, changes) =>
    settle(() => http.PATCH(`${SERVICE}/ImportStagingRows(${rowId})`, changes)),
  patchSession: (sessionId, changes) =>
    settle(() =>
      http.PATCH(`${SERVICE}/ImportSessions(${sessionId})`, changes),
    ),
  readSession: (sessionId, query = "") =>
    settle(() => http.GET(`${SERVICE}/ImportSessions(${sessionId})${query}`)),
  readRow: (rowId, query = "") =>
    settle(() => http.GET(`${SERVICE}/ImportStagingRows(${rowId})${query}`)),
  readCard: (cardId, query = "") =>
    settle(() => http.GET(`${SERVICE}/CardInstances(${cardId})${query}`)),
  readCollection: path => settle(() => http.GET(`${SERVICE}/${path}`)),
  readMetadata: () => settle(() => http.GET(`${SERVICE}/$metadata`)),
});

/** Seeds the cards, vendors and merchant pattern every session spec relies on. */
export const seedSessionWorld = async (): Promise<void> => {
  await INSERT.into("com.financialplanner.MarketCard").entries([
    SCOTIA_GOLD_MARKET_CARD,
    NO_FORMAT_MARKET_CARD,
    AMEX_COBALT,
  ]);
  await INSERT.into("com.financialplanner.Offer").entries([
    SCOTIA_GOLD_OFFER,
    NO_FORMAT_OFFER,
    AMEX_COBALT_DEC2025_OFFER,
  ]);
  await INSERT.into(STORE.CARD).entries([...SESSION_WORLD_CARDS]);
  await INSERT.into("com.financialplanner.Vendor").entries([
    ...SESSION_WORLD_VENDORS,
  ]);
  await INSERT.into("com.financialplanner.MerchantPattern").entries([
    NETFLIX_PATTERN,
  ]);
};

/**
 * Stages sessions straight into the store, files and rows with them.
 * @param sessions Each session with its files and rows.
 */
export const seedSessions = async (
  sessions: readonly Record<string, unknown>[],
): Promise<void> => {
  for (const session of sessions) {
    await INSERT.into(STORE.SESSION).entries({ ...session });
  }
};

/**
 * Inserts one staged row on its own, outside a session's deep insert.
 * @param row The row as the store takes it.
 * @returns The store's refusal message, or null when it took the row.
 */
export const insertStagedRow = async (
  row: Record<string, unknown>,
): Promise<string | null> => {
  try {
    await INSERT.into(STORE.ROW).entries({ ...row });
    return null;
  } catch (error) {
    return (error as Error).message;
  }
};

/**
 * Stages a row-action slot: its card, the booking its duplicate matches, and its session.
 * @param slot The slot as built by buildRowActionSession.
 * @param slot.card The slot's card.
 * @param slot.booked The booked transaction the duplicate matches.
 * @param slot.session The session with its files and rows.
 */
export const seedRowActionSlot = async (slot: {
  card: Record<string, unknown>;
  booked: Record<string, unknown>;
  session: Record<string, unknown>;
}): Promise<void> => {
  await INSERT.into(STORE.CARD).entries({ ...slot.card });
  await INSERT.into(STORE.TRANSACTION).entries({ ...slot.booked });
  await seedSessions([slot.session]);
};

/**
 * Books transactions as if imported earlier.
 * @param transactions The transactions.
 */
export const seedBookedTransactions = async (
  transactions: readonly Record<string, unknown>[],
): Promise<void> => {
  await INSERT.into(STORE.TRANSACTION).entries(
    transactions.map(row => ({ ...row })),
  );
};

/**
 * Reads one staged row from the store.
 * @param rowId The row.
 * @returns The row, or null when it no longer exists.
 */
export const readStoredRow = async (
  rowId: string,
): Promise<StoredRow | null> => {
  const row = (await SELECT.one.from(STORE.ROW).where({ ID: rowId })) as
    Record<string, unknown> | undefined;
  return row ? normaliseRow(row) : null;
};

/**
 * Reads several staged rows from the store, keyed by id.
 * @param rowIds The rows.
 * @returns Each row that still exists, by id.
 */
export const readStoredRows = async (
  rowIds: readonly string[],
): Promise<Record<string, StoredRow>> => {
  const rows = (await SELECT.from(STORE.ROW).where({
    ID: { in: [...rowIds] },
  })) as Record<string, unknown>[];
  return Object.fromEntries(
    rows.map(row => [String(row.ID), normaliseRow(row)]),
  );
};

/**
 * Reads every staged row of a session from the store.
 * @param sessionId The session.
 * @returns Its rows.
 */
export const readStoredSessionRows = async (
  sessionId: string,
): Promise<StoredRow[]> => {
  const rows = (await SELECT.from(STORE.ROW).where({
    session_ID: sessionId,
  })) as Record<string, unknown>[];
  return rows.map(normaliseRow);
};

/**
 * Reads a session from the store.
 * @param sessionId The session.
 * @returns The session, or null when it no longer exists.
 */
export const readStoredSession = async (
  sessionId: string,
): Promise<StoredSession | null> => {
  const row = (await SELECT.one
    .from(STORE.SESSION)
    .where({ ID: sessionId })) as Record<string, unknown> | undefined;
  return row
    ? {
        ID: String(row.ID),
        state: String(row.state),
        wizardStep: Number(row.wizardStep),
        importLog_ID: (row.importLog_ID as string | null) ?? null,
      }
    : null;
};

/**
 * Reads the sessions a card holds in the store.
 * @param cardId The card.
 * @returns Its sessions.
 */
export const readStoredSessionsOfCard = async (
  cardId: string,
): Promise<StoredSession[]> => {
  const rows = (await SELECT.from(STORE.SESSION).where({
    cardInstance_ID: cardId,
  })) as Record<string, unknown>[];
  return rows.map(row => ({
    ID: String(row.ID),
    state: String(row.state),
    wizardStep: Number(row.wizardStep),
    importLog_ID: (row.importLog_ID as string | null) ?? null,
  }));
};

/**
 * Counts which of the given files still exist in the store.
 * @param fileIds The files.
 * @returns How many remain.
 */
export const countStoredFiles = async (
  fileIds: readonly string[],
): Promise<number> => {
  const rows = (await SELECT.from(STORE.FILE)
    .columns("ID")
    .where({ ID: { in: [...fileIds] } })) as unknown[];
  return rows.length;
};

/**
 * Reads the transactions booked on a card.
 * @param cardIds The cards.
 * @returns Their transactions.
 */
export const readTransactionsOfCards = async (
  cardIds: readonly string[],
): Promise<StoredTransaction[]> => {
  const rows = (await SELECT.from(STORE.TRANSACTION).where({
    cardInstance_ID: { in: [...cardIds] },
  })) as Record<string, unknown>[];
  return rows.map(row => ({
    ID: String(row.ID),
    cardInstance_ID: (row.cardInstance_ID as string | null) ?? null,
    source: String(row.source),
    amount: Number(row.amount),
    rawDescription: String(row.rawDescription),
    vendor_ID: (row.vendor_ID as string | null) ?? null,
    purchaseType_ID: (row.purchaseType_ID as string | null) ?? null,
    earningCategory_ID: (row.earningCategory_ID as string | null) ?? null,
  }));
};

/**
 * Reads the Import Log rows written for a card.
 * @param cardId The card.
 * @returns Its Import Log rows.
 */
export const readImportLogsOfCard = async (
  cardId: string,
): Promise<StoredImportLog[]> => {
  const rows = (await SELECT.from(STORE.IMPORT_LOG).where({
    cardInstance_ID: cardId,
  })) as Record<string, unknown>[];
  return rows.map(row => ({
    ID: String(row.ID),
    cardInstance_ID: String(row.cardInstance_ID),
    fileName: String(row.fileName),
    transactionCount: Number(row.transactionCount),
    totalAmount: Number(row.totalAmount),
    skippedCount: Number(row.skippedCount),
  }));
};

/**
 * Clears every uncleared New row of a session, as the user does row by row.
 * @param api The staging surface's callers.
 * @param sessionId The session.
 */
export const clearRemainingRows = async (
  api: SessionApi,
  sessionId: string,
): Promise<void> => {
  const rows = await readStoredSessionRows(sessionId);
  for (const row of rows.filter(
    candidate => candidate.bucket === "new" && !candidate.isCleared,
  )) {
    await api.rowAction(row.ID, "clear");
  }
};

/** The switch that makes every Import Log insert fail while it is on. */
const importLogFailure = { armed: false };

/** Registers, once per spec file, the store hook that fails an Import Log insert while armed. */
export const installImportLogFailure = async (): Promise<void> => {
  const store = await cds.connect.to("db");
  store.before("*", (req: cds.Request) => {
    const target = (req as unknown as { target?: { name?: string } }).target;
    if (
      importLogFailure.armed &&
      req.event === "CREATE" &&
      target?.name === STORE.IMPORT_LOG
    ) {
      throw new Error("Import Log insert failed on purpose");
    }
  });
};

/**
 * Runs a call while every Import Log insert fails, then disarms.
 * @param call The call to run.
 * @returns The call's result.
 */
export const withImportLogFailing = async <TResult>(
  call: () => Promise<TResult>,
): Promise<TResult> => {
  importLogFailure.armed = true;
  try {
    return await call();
  } finally {
    importLogFailure.armed = false;
  }
};

/**
 * Reads the values of one property from an OData collection body.
 * @param outcome The collection read.
 * @param property The property.
 * @returns Its values, sorted.
 */
export const valuesOf = (
  outcome: ODataOutcome<{ value: Record<string, unknown>[] }>,
  property: string,
): unknown[] => (outcome.data.value ?? []).map(entry => entry[property]).sort();

/**
 * Normalises a stored row's flags and amount, which the store may hand back as 0/1 or strings.
 * @param row The raw row.
 * @returns The typed row.
 */
const normaliseRow = (row: Record<string, unknown>): StoredRow => ({
  ID: String(row.ID),
  session_ID: (row.session_ID as string | null) ?? null,
  bucket: String(row.bucket),
  postedAt: (row.postedAt as string | null) ?? null,
  amount: toAmount(row.amount),
  rawDescription: (row.rawDescription as string | null) ?? null,
  cardInstance_ID: (row.cardInstance_ID as string | null) ?? null,
  vendor_ID: (row.vendor_ID as string | null) ?? null,
  purchaseType_ID: (row.purchaseType_ID as string | null) ?? null,
  earningCategory_ID: (row.earningCategory_ID as string | null) ?? null,
  vendorUserSet: toFlag(row.vendorUserSet),
  purchaseTypeUserSet: toFlag(row.purchaseTypeUserSet),
  earningCategoryUserSet: toFlag(row.earningCategoryUserSet),
  suggestedVendor_ID: (row.suggestedVendor_ID as string | null) ?? null,
  isCleared: toFlag(row.isCleared),
  filledBy_ID: (row.filledBy_ID as string | null) ?? null,
  priorVendorUserSet: toFlag(row.priorVendorUserSet),
  priorPurchaseTypeUserSet: toFlag(row.priorPurchaseTypeUserSet),
  priorEarningCategoryUserSet: toFlag(row.priorEarningCategoryUserSet),
  matchedTransaction_ID: (row.matchedTransaction_ID as string | null) ?? null,
  duplicateDecision: (row.duplicateDecision as string | null) ?? null,
  correctedValue: (row.correctedValue as string | null) ?? null,
});
