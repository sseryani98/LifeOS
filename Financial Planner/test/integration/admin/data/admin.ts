/**
 * Named test data constants for AdminService integration tests.
 * UPPER_SNAKE_CASE naming convention.
 *
 * These represent invalid, edge-case, and valid payloads used to test
 * cross-field rules, validation constraints, and uniqueness enforcement.
 *
 * See TEST_STRATEGY.md for naming pattern and canonical test world.
 */

import {
  TD_ISSUER,
  GROCERIES_CATEGORY,
  DINING_CATEGORY,
  REIMBURSABLE_CATEGORY,
  AEROPLAN_PROGRAM,
  GROCERIES_EARNING_CATEGORY,
  SCOTIA_CSV_CONFIG,
  RRSP_ACCOUNT_TYPE,
  SALARY_INCOME_TYPE,
  LOUNGE_PASS_PERK,
  SIGNUP_BONUS_ADJUSTMENT,
  FLIGHT_REDEMPTION,
  AMEX_ISSUER,
} from "../../../shared/data/reference.js";

import { GROCERIES_ALLOCATION_CURRENT } from "../../../shared/data/budget.js";

/** Allocation referencing an excluded-from-budget category — should be rejected */
export const ALLOCATION_EXCLUDED_CATEGORY = {
  purchaseCategory_ID: REIMBURSABLE_CATEGORY.ID,
  ratio: 10,
  effectiveFrom: "2028-01-01",
  effectiveTo: "9999-12-31",
} as const;

/** Allocation with a closed effectiveTo — should be rejected (historical protection) */
export const ALLOCATION_HISTORICAL_EFFECTIVE_TO = {
  purchaseCategory_ID: GROCERIES_CATEGORY.ID,
  ratio: 25,
  effectiveFrom: "2028-01-01",
  effectiveTo: "2028-12-31",
} as const;

/** Allocation duplicating [purchaseCategory, effectiveFrom] of seeded data — should be rejected */
export const ALLOCATION_DUPLICATE_COMPOSITE = {
  purchaseCategory_ID: GROCERIES_CATEGORY.ID,
  ratio: 50,
  effectiveFrom: GROCERIES_ALLOCATION_CURRENT.effectiveFrom,
  effectiveTo: "9999-12-31",
} as const;

/** Allocation with same category but different effectiveFrom — should succeed */
export const ALLOCATION_DIFFERENT_EFFECTIVE_FROM = {
  purchaseCategory_ID: GROCERIES_CATEGORY.ID,
  ratio: 30,
  effectiveFrom: "2027-01-01",
  effectiveTo: "9999-12-31",
} as const;

/** Allocation with ratio above 100 — should be rejected */
export const ALLOCATION_RATIO_ABOVE_MAX = {
  purchaseCategory_ID: DINING_CATEGORY.ID,
  ratio: 150,
  effectiveFrom: "2028-01-01",
  effectiveTo: "9999-12-31",
} as const;

/** Allocation with negative ratio — should be rejected */
export const ALLOCATION_RATIO_NEGATIVE = {
  purchaseCategory_ID: DINING_CATEGORY.ID,
  ratio: -5,
  effectiveFrom: "2028-06-01",
  effectiveTo: "9999-12-31",
} as const;

/** Allocation missing ratio — should be rejected (@mandatory) */
export const ALLOCATION_MISSING_RATIO = {
  purchaseCategory_ID: DINING_CATEGORY.ID,
  effectiveFrom: "2029-01-01",
  effectiveTo: "9999-12-31",
} as const;

/** Rule with neither issuer nor rewards program — should be rejected */
export const ISSUER_RULE_ORPHAN = {
  ruleType: "MAX_CONCURRENT",
  referenceDate: "application",
  parameterCount: 5,
  description: "Max 5 concurrent applications",
} as const;

/** Rule with only issuer set — should succeed */
export const ISSUER_RULE_ISSUER_ONLY = {
  issuer_ID: TD_ISSUER.ID,
  ruleType: "MAX_CONCURRENT",
  referenceDate: "application",
  parameterCount: 4,
  description: "Max 4 concurrent applications for issuer",
} as const;

/** Config with both amount styles set — should be rejected (XOR violation) */
export const CSV_CONFIG_XOR_BOTH = {
  issuer_ID: TD_ISSUER.ID,
  configName: "XOR Both Test",
  dateColumn: "Date",
  dateFormat: "YYYY-MM-DD",
  descriptionColumn: "Desc",
  amountColumn: "Amount",
  amountSign: "NEGATIVE_IS_DEBIT",
  debitColumn: "Debit",
  creditColumn: "Credit",
} as const;

/** Config with neither amount style set — should be rejected (XOR violation) */
export const CSV_CONFIG_XOR_NEITHER = {
  issuer_ID: TD_ISSUER.ID,
  configName: "XOR Neither Test",
  dateColumn: "Date",
  dateFormat: "YYYY-MM-DD",
  descriptionColumn: "Desc",
} as const;

/** Config with statusColumn but no statusPostedValue — should be rejected */
export const CSV_CONFIG_MISSING_STATUS_VALUE = {
  issuer_ID: TD_ISSUER.ID,
  configName: "Missing Status Value Test",
  dateColumn: "Date",
  dateFormat: "YYYY-MM-DD",
  descriptionColumn: "Desc",
  amountColumn: "Amount",
  amountSign: "NEGATIVE_IS_DEBIT",
  statusColumn: "Status",
} as const;

/** Duplicate of SCOTIA_CSV_CONFIG.configName — should be rejected */
export const CSV_CONFIG_DUPLICATE_NAME = {
  issuer_ID: TD_ISSUER.ID,
  configName: SCOTIA_CSV_CONFIG.configName,
  dateColumn: "Date",
  dateFormat: "YYYY-MM-DD",
  descriptionColumn: "Desc",
  amountColumn: "Amt",
  amountSign: "NEGATIVE_IS_DEBIT",
} as const;

/** First mapping — created to set up the duplicate test */
export const SCRAPE_MAPPING_FIRST = {
  entityType: "Issuer",
  sourceText: "Duplicate Source",
  targetId: TD_ISSUER.ID,
} as const;

/** Duplicate of SCRAPE_MAPPING_FIRST [entityType, sourceText] — should be rejected */
export const SCRAPE_MAPPING_DUPLICATE = {
  entityType: "Issuer",
  sourceText: "Duplicate Source",
  targetId: AMEX_ISSUER.ID,
} as const;

export const ISSUER_DUPLICATE_NAME = {
  name: TD_ISSUER.name,
  shortName: "DUP",
} as const;

export const PROGRAM_DUPLICATE_NAME = {
  name: AEROPLAN_PROGRAM.name,
  currencyType_code: "points",
  cppValuation: 1.0,
} as const;

export const PURCHASE_CATEGORY_DUPLICATE_NAME = {
  name: GROCERIES_CATEGORY.name,
  excludesFromBudget: false,
} as const;

export const EARNING_CATEGORY_DUPLICATE_NAME = {
  name: GROCERIES_EARNING_CATEGORY.name,
} as const;

export const FINANCIAL_ACCOUNT_TYPE_DUPLICATE_NAME = {
  name: RRSP_ACCOUNT_TYPE.name,
  isAsset: true,
} as const;

export const INCOME_SOURCE_TYPE_DUPLICATE_NAME = {
  name: SALARY_INCOME_TYPE.name,
} as const;

export const PERK_TYPE_DUPLICATE_NAME = {
  name: LOUNGE_PASS_PERK.name,
} as const;

export const ADJUSTMENT_TYPE_DUPLICATE_NAME = {
  name: SIGNUP_BONUS_ADJUSTMENT.name,
} as const;

export const REDEMPTION_TYPE_DUPLICATE_NAME = {
  name: FLIGHT_REDEMPTION.name,
} as const;

export const ISSUER_MISSING_NAME = {
  shortName: "X",
} as const;

export const ISSUER_MISSING_SHORT_NAME = {
  name: "Some Issuer",
} as const;

export const PROGRAM_MISSING_CURRENCY = {
  name: "Missing Currency",
  cppValuation: 1.0,
} as const;

export const RECURRENT_EXPENSE_MISSING_NAME = {
  amount: 10.0,
  effectiveFrom: "2026-04-01",
  effectiveTo: "9999-12-31",
} as const;

/** One Provider Connection per sync status, so each status's label and criticality is read off its own row. */
export const SYNC_STATUS_CONNECTION_ID = {
  SUCCESS: "5c5c0001-0000-4000-8000-000000000001",
  ERROR: "5c5c0001-0000-4000-8000-000000000002",
  NEVER_SYNCED: "5c5c0001-0000-4000-8000-000000000003",
} as const;

/** The access URL is a placeholder ciphertext: the status read never decrypts it. */
export const SYNC_STATUS_CONNECTIONS = [
  {
    ID: SYNC_STATUS_CONNECTION_ID.SUCCESS,
    providerType: "simplefin",
    displayName: "Synced Bridge",
    accessUrlEnc: "iv:tag:ciphertext",
    lastSyncAt: "2026-06-28T20:00:00.000Z",
    lastSyncStatus: "success",
    isActive: true,
  },
  {
    ID: SYNC_STATUS_CONNECTION_ID.ERROR,
    providerType: "simplefin",
    displayName: "Failing Bridge",
    accessUrlEnc: "iv:tag:ciphertext",
    lastSyncAt: "2026-06-28T20:00:00.000Z",
    lastSyncStatus: "error",
    lastErrorMessage: "Access revoked",
    isActive: true,
  },
  {
    ID: SYNC_STATUS_CONNECTION_ID.NEVER_SYNCED,
    providerType: "simplefin",
    displayName: "New Bridge",
    accessUrlEnc: "iv:tag:ciphertext",
    lastSyncStatus: "never_synced",
    isActive: true,
  },
] as const;

/** A connection the field-guard tests write to, kept apart so the status rows above stay as seeded. */
export const GUARDED_CONNECTION = {
  ID: "5c5c0001-0000-4000-8000-000000000004",
  providerType: "simplefin",
  displayName: "Guarded Bridge",
  accessUrlEnc: "iv:tag:ciphertext",
  lastSyncAt: "2026-06-28T20:00:00.000Z",
  lastSyncStatus: "error",
  lastErrorMessage: "Access revoked",
  isActive: true,
} as const;

/** An account mapped under the guarded connection, so expanding its parent shows what the account page receives. */
export const GUARDED_ACCOUNT = {
  ID: "5c5c0002-0000-4000-8000-000000000001",
  providerConnection_ID: GUARDED_CONNECTION.ID,
  externalAccountId: "ACT-GUARDED",
  accountName: "Guarded Account",
  isActive: true,
} as const;

/** A client POST that tries to create a connection outside the setup-token claim. */
export const CLIENT_CREATED_CONNECTION = {
  providerType: "simplefin",
  displayName: "Client Bridge",
} as const;

/** $metadata annotation targets the Connection Manager's status column reads. */
export const ADMIN_METADATA_TARGET = {
  CONNECTIONS: "AdminService.ProviderConnections",
  CONNECTIONS_SET: "AdminService.EntityContainer/ProviderConnections",
  IS_ACTIVE: "AdminService.ProviderConnections/isActive",
  LAST_ERROR_MESSAGE: "AdminService.ProviderConnections/lastErrorMessage",
  LAST_SYNC_AT: "AdminService.ProviderConnections/lastSyncAt",
  LAST_SYNC_STATUS: "AdminService.ProviderConnections/lastSyncStatus",
  LAST_SYNC_STATUS_CRITICALITY:
    "AdminService.ProviderConnections/lastSyncStatusCriticality",
  SYNC_STATUS_CODE: "AdminService.SyncStatusTypes/code",
} as const;
