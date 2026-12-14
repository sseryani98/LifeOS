import cds from "@sap/cds";

import { BaseService } from "../shared/baseService.js";

import { CsvSessionMapper } from "./csvSessionMapper.js";
import { CsvSessionStartValidator } from "./csvSessionStartValidator.js";
import { STAGING } from "./constants.js";
import type { CsvImportDataService } from "./csvImportDataService.js";
import type { CsvImportService } from "./csvImportService.js";
import type { CsvSessionDataService } from "./csvSessionDataService.js";
import type {
  CsvFormatConfigRecord,
  CsvUploadFile,
  ImportSessionRecord,
  ParsedUpload,
  StagingRowPatch,
} from "./types.js";

/**
 * Opens an import session: parses every uploaded file once and stages each
 * parsed row server-side, so the review survives a reload and every later
 * action works on stored rows rather than on what the browser holds.
 */
export class CsvSessionStartService extends BaseService {
  private readonly importData: CsvImportDataService;
  private readonly importService: CsvImportService;
  private readonly sessionData: CsvSessionDataService;

  /**
   * Creates the start engine.
   * @param importService The parse engine that classifies each file's rows.
   * @param importData Data access for the card's format config and attribution cards.
   * @param sessionData Data access for the staging tables.
   */
  constructor(
    importService: CsvImportService,
    importData: CsvImportDataService,
    sessionData: CsvSessionDataService,
  ) {
    super("integration.csv");
    this.importService = importService;
    this.importData = importData;
    this.sessionData = sessionData;
  }

  /**
   * Action entry point: refuses what cannot become a session, else stages the files.
   * @param req Request carrying cardInstance_ID and files.
   * @returns The new session with its counts, or undefined when refused.
   */
  async startImport(req: cds.Request): Promise<ImportSessionRecord | undefined> {
    const request = CsvSessionMapper.toStartRequest(req.data);
    const errors = CsvSessionStartValidator.validateStartRequest(request);
    if (errors.length > 0) {
      this._raiseErrors(req, errors);
      return undefined;
    }
    const cardInstanceId = request.cardInstance_ID as string;
    const config = await this._resolveConfig(req, cardInstanceId);
    if (!config) {
      return undefined;
    }
    const uploads = await this._parseUploads(cardInstanceId, request.files as CsvUploadFile[]);
    const rowErrors = CsvSessionStartValidator.validateParsedRowCount(
      CsvSessionMapper.toParsedRowCount(uploads),
    );
    if (rowErrors.length > 0) {
      this._raiseErrors(req, rowErrors);
      return undefined;
    }
    const sessionId = await this._writeSession(cardInstanceId, config, uploads);
    this.logger.info("STATE_CHANGE", "CSV import session started", { sessionId });
    return this.sessionData.readSession(sessionId);
  }

  /**
   * Resolves the card's format config, refusing a card that already has an
   * open session or whose issuer has none.
   * @param req Request to refuse on.
   * @param cardInstanceId The card.
   * @returns The config, or null when the start is refused.
   */
  private async _resolveConfig(
    req: cds.Request,
    cardInstanceId: string,
  ): Promise<CsvFormatConfigRecord | null> {
    if (await this.sessionData.findOpenSession(cardInstanceId)) {
      this._raiseRefusal(req, { status: 409, messageKey: "ingestion.csv.sessionOpen" });
      return null;
    }
    const config = await this.importData.getFormatConfigForCard(cardInstanceId);
    if (!config) {
      this._raiseRefusal(req, { status: 409, messageKey: "ingestion.csv.noFormatConfig" });
    }
    return config;
  }

  /**
   * Parses every file before anything is written, so a refusal leaves no trace.
   * @param cardInstanceId The card.
   * @param files The uploaded files.
   * @returns Each file with its parse result.
   */
  private async _parseUploads(
    cardInstanceId: string,
    files: CsvUploadFile[],
  ): Promise<ParsedUpload[]> {
    const uploads: ParsedUpload[] = [];
    for (const file of files) {
      const fileName = String(file.fileName);
      const fileContent = String(file.fileContent);
      const result = await this.importService.parseFile({
        cardInstance_ID: cardInstanceId,
        fileName,
        fileContent,
      });
      uploads.push({ fileName, fileContent, result });
    }
    return uploads;
  }

  /**
   * Writes the session, one file per upload and one row per parsed row.
   * @param cardInstanceId The card.
   * @param config The card's format config.
   * @param uploads The parsed uploads.
   * @returns The new session's id.
   */
  private async _writeSession(
    cardInstanceId: string,
    config: CsvFormatConfigRecord,
    uploads: ParsedUpload[],
  ): Promise<string> {
    const sessionId = cds.utils.uuid();
    const uploadedAt = Date.now();
    const files: StagingRowPatch[] = [];
    const rows: StagingRowPatch[] = [];
    uploads.forEach((upload, index) => {
      const fileId = cds.utils.uuid();
      const createdAt = new Date(uploadedAt + index).toISOString();
      files.push(CsvSessionMapper.toFileInsert(fileId, sessionId, upload, createdAt));
      rows.push(...this._buildRows({ session_ID: sessionId, file_ID: fileId }, upload));
    });
    await this.sessionData.insertSession(
      {
        ID: sessionId,
        cardInstance_ID: cardInstanceId,
        state: STAGING.STATE.OPEN,
        wizardStep: STAGING.REVIEW_STEP,
        showCardColumn: await this._resolveShowCardColumn(cardInstanceId, config),
      },
      files,
      rows,
    );
    return sessionId;
  }

  /**
   * Builds the staged rows of one parsed file.
   * @param fileRef The session and file the rows belong to.
   * @param fileRef.session_ID The session.
   * @param fileRef.file_ID The file.
   * @param upload The parsed upload.
   * @returns The row inserts.
   */
  private _buildRows(
    fileRef: { session_ID: string; file_ID: string },
    upload: ParsedUpload,
  ): StagingRowPatch[] {
    const { result } = upload;
    return [
      ...[...result.newRows, ...result.potentialDuplicates].map(row =>
        CsvSessionMapper.toClassifiedRowInsert(cds.utils.uuid(), fileRef, row),
      ),
      ...result.excludedRows.map(row =>
        CsvSessionMapper.toExcludedRowInsert(cds.utils.uuid(), fileRef, row),
      ),
    ];
  }

  /**
   * The Card column helps only when there is a choice to make and a cardmember
   * to default it from.
   * @param cardInstanceId The card.
   * @param config The card's format config.
   * @returns Whether the review shows the Card column.
   */
  private async _resolveShowCardColumn(
    cardInstanceId: string,
    config: CsvFormatConfigRecord,
  ): Promise<boolean> {
    const cards = await this.importData.getAttributionCards(cardInstanceId);
    return cards.length > 1 && Boolean(config.cardmemberColumn);
  }
}
