import {
  SAVE_REQUEST_ALL_UNCATEGORIZED,
  SAVE_REQUEST_THREE_ROWS,
  VENDOR_AMAZON_ID,
} from "../../../shared/data/ingestion/csv.js";
import { SAVE_REQUEST_FLOAT_DRIFT, SAVE_REQUEST_TOP_VENDOR_CONTESTED } from "../data/csvImportSave.js";
import { buildCsvImportSaveMocks } from "../support/csvImportSaveMocks.js";

describe("CsvImportSaveService", () => {
  /** Every reviewed row must be persisted in one insert so a batch save is atomic, not row-by-row. */
  it("persists all reviewed rows as transactions", async () => {
    const mocks = buildCsvImportSaveMocks();

    await mocks.service.writeImport(SAVE_REQUEST_THREE_ROWS);

    const inserted = mocks.data.insertTransactions.mock.calls[0][0];
    expect(inserted).toHaveLength(3);
    expect(inserted.every(row => row.source === "csv")).toBe(true);
  });

  /** One import-log row must record the run so the history shows count, total, and skipped. */
  it("writes a single import-log row with the run totals", async () => {
    const mocks = buildCsvImportSaveMocks();

    await mocks.service.writeImport(SAVE_REQUEST_THREE_ROWS);

    expect(mocks.data.insertImportLog).toHaveBeenCalledTimes(1);
    const log = mocks.data.insertImportLog.mock.calls[0][0];
    expect(log.transactionCount).toBe(3);
    expect(log.skippedCount).toBe(1);
  });

  /** The summary total must equal the sum of imported amounts so the post-import screen reconciles with the rows. */
  it("returns a summary with the transaction count and summed total", async () => {
    const mocks = buildCsvImportSaveMocks();

    const summary = await mocks.service.writeImport(SAVE_REQUEST_THREE_ROWS);

    expect(summary.transactionCount).toBe(3);
    expect(summary.totalAmount).toBe(-76.46);
  });

  /** Amounts summed in floating point drift past the cent; unrounded, the summary and the Import Log would show -0.30000000000000004. */
  it("rounds the summed total to cents in the summary and the import log", async () => {
    const mocks = buildCsvImportSaveMocks();

    const summary = await mocks.service.writeImport(SAVE_REQUEST_FLOAT_DRIFT);

    expect(summary.totalAmount).toBe(-0.3);
    expect(mocks.data.insertImportLog.mock.calls[0][0].totalAmount).toBe(-0.3);
  });

  /** The post-import summary names the most-frequent vendor, so the winning vendor id must drive the name lookup. */
  it("resolves the most-frequent vendor as the top vendor", async () => {
    const mocks = buildCsvImportSaveMocks("Amazon");

    const summary = await mocks.service.writeImport(SAVE_REQUEST_TOP_VENDOR_CONTESTED);

    expect(mocks.data.getVendorName).toHaveBeenCalledWith(VENDOR_AMAZON_ID);
    expect(summary.topVendorName).toBe("Amazon");
  });

  /** An all-uncategorized batch has no vendor to name, so the top vendor must be null, not a crash. */
  it("returns a null top vendor when no row is categorized", async () => {
    const mocks = buildCsvImportSaveMocks();

    const summary = await mocks.service.writeImport(SAVE_REQUEST_ALL_UNCATEGORIZED);

    expect(summary.topVendorName).toBeNull();
    expect(mocks.data.getVendorName).not.toHaveBeenCalled();
  });
});
