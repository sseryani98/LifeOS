// Harness for the CSV parse integration test: the real engine on the in-memory
// DB, and seeded CIBC + Amex cards so the seeded format configs resolve.

import { CategorizationDataService } from "../../../../srv/modules/categorization/categorizationDataService.js";
import { CategorizationService } from "../../../../srv/modules/categorization/categorizationService.js";
import { CsvImportDataService } from "../../../../srv/modules/ingestion/csvImportDataService.js";
import { CsvImportService } from "../../../../srv/modules/ingestion/csvImportService.js";
import { DeduplicationDataService } from "../../../../srv/modules/ingestion/deduplicationDataService.js";
import { DeduplicationService } from "../../../../srv/modules/ingestion/deduplicationService.js";

import {
  AMEX_COBALT,
  AMEX_COBALT_DEC2025_OFFER,
  AMEX_COBALT_INSTANCE,
  CIBC_AEROPLAN_OFFER,
  CIBC_AEROPLAN_VISA_INFINITE,
  TO_CANCEL_CARD_INSTANCE,
} from "../../../shared/data/cards.js";
import {
  AMEX_SUPP_PERSON_1_INSTANCE,
  AMEX_SUPP_PERSON_2_INSTANCE,
  CIBC_PER_SPEC_CARD_INSTANCES,
  RBC_CARD_INSTANCE,
  RBC_MARKET_CARD,
  RBC_OFFER,
} from "../data/csvImport.js";

/** The real CSV import engine wired to the in-memory DB. */
export const buildCsvImportService = (): CsvImportService => {
  return new CsvImportService(
    new CsvImportDataService(),
    new DeduplicationService(new DeduplicationDataService()),
    new CategorizationService(new CategorizationDataService()),
  );
};

/** Persists one transaction so a CSV row can be compared with it on the natural key. */
export const seedPersistedTransaction = async (
  transaction: Record<string, unknown>,
): Promise<void> => {
  await INSERT.into("com.financialplanner.Transaction").entries([
    { ...transaction },
  ]);
};

/** Seeds CIBC cards (issuer has a seeded CsvFormatConfig), an RBC card (none), and an Amex primary with two supps. */
export const seedCsvImport = async (): Promise<void> => {
  await INSERT.into("com.financialplanner.MarketCard").entries([
    CIBC_AEROPLAN_VISA_INFINITE,
  ]);
  await INSERT.into("com.financialplanner.Offer").entries([
    CIBC_AEROPLAN_OFFER,
  ]);
  await INSERT.into("com.financialplanner.CardInstance").entries([
    TO_CANCEL_CARD_INSTANCE,
    ...CIBC_PER_SPEC_CARD_INSTANCES,
  ]);
  await INSERT.into("com.financialplanner.MarketCard").entries([
    RBC_MARKET_CARD,
  ]);
  await INSERT.into("com.financialplanner.Offer").entries([RBC_OFFER]);
  await INSERT.into("com.financialplanner.CardInstance").entries([
    RBC_CARD_INSTANCE,
  ]);
  await INSERT.into("com.financialplanner.MarketCard").entries([AMEX_COBALT]);
  await INSERT.into("com.financialplanner.Offer").entries([
    AMEX_COBALT_DEC2025_OFFER,
  ]);
  await INSERT.into("com.financialplanner.CardInstance").entries([
    AMEX_COBALT_INSTANCE,
    AMEX_SUPP_PERSON_1_INSTANCE,
    AMEX_SUPP_PERSON_2_INSTANCE,
  ]);
};
