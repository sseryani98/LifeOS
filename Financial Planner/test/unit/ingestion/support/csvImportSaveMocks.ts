// Harness for the CsvImportSaveService unit test: wires the save engine to a
// mocked data layer while using the real mapper, so specs stay AAA.

import { CsvImportSaveService } from "../../../../srv/modules/ingestion/csvImportSaveService.js";

import type { CsvImportDataService } from "../../../../srv/modules/ingestion/csvImportDataService.js";

export interface CsvImportSaveMocks {
  data: jest.Mocked<CsvImportDataService>;
  service: CsvImportSaveService;
}

/** Builds a fresh CsvImportSaveService with its data layer mocked. */
export const buildCsvImportSaveMocks = (vendorName = "Amazon"): CsvImportSaveMocks => {
  const data = {
    insertTransactions: jest.fn(async () => undefined),
    insertImportLog: jest.fn(async () => undefined),
    getVendorName: jest.fn(async () => vendorName),
  } as unknown as jest.Mocked<CsvImportDataService>;

  const service = new CsvImportSaveService(data);
  return { data, service };
};
