import Filter from "sap/ui/model/Filter";
import FilterOperator from "sap/ui/model/FilterOperator";
import type Context from "sap/ui/model/odata/v4/Context";
import type ODataModel from "sap/ui/model/odata/v4/ODataModel";
import type {
  CreatedEntity,
  ImportSummary,
  SessionRef,
  UploadFile,
} from "com/financialplanner/csvimportwizard/model/types";
import { ODATA_PATH, SESSION_STATE } from "com/financialplanner/csvimportwizard/model/constants";

/**
 * Owns every OData V4 call of the CSV Import Wizard:
 * opening, resuming, stepping, discarding and saving an import session, the
 * bulk categorization, and on-the-fly reference creation.
 */
export default class CsvImportWizardService {
  private readonly _model: ODataModel;

  /**
   * @param model the app's default TransactionService OData V4 model
   */
  public constructor(model: ODataModel) {
    this._model = model;
  }

  /**
   * Copies the first selected row's categorization onto the other selected
   * rows, then re-reads the session so its tables show the copied values.
   * @param session the bound session context
   * @param rows the selected New rows, the source first
   * @returns resolves once the session is re-read
   */
  public async applyCategorization(session: Context, rows: Context[]): Promise<void> {
    const [source, ...targets] = rows.map(row => row.getProperty("ID") as string);
    const operation = this._model.bindContext(ODATA_PATH.APPLY_CATEGORIZATION);
    operation.setParameter("sourceRow_ID", source);
    operation.setParameter("targetRow_IDs", targets);
    await operation.invoke();
    await session.requestRefresh();
  }

  /**
   * Binds the page to a session.
   * @param sessionId the session's id
   * @returns the session's context
   */
  public bindSession(sessionId: string): Context {
    return this._model.bindContext(`${ODATA_PATH.IMPORT_SESSIONS}(${sessionId})`).getBoundContext() as Context;
  }

  /**
   * Creates a reference entry on the fly; a purchase type also takes its category.
   * Re-reads the model after, so every row's value help lists the new entry.
   * @param entitySet the entity set (e.g. "/Vendors")
   * @param name the new entry's name
   * @param categoryId the purchase category, for a purchase type only
   * @returns the created entry
   */
  public async createReference(
    entitySet: string,
    name: string,
    categoryId?: string,
  ): Promise<CreatedEntity> {
    const data = categoryId ? { name, category_ID: categoryId } : { name };
    const context = this._model.bindList(entitySet).create(data);
    await context.created();
    this._model.refresh();
    return context.getObject() as CreatedEntity;
  }

  /**
   * Discards the session: the server deletes it with its files and rows. Re-reads
   * the model after, so the card table drops the card's In Progress status.
   * @param session the bound session context
   * @returns resolves once discarded
   */
  public async deleteImport(session: Context): Promise<void> {
    await this._model.bindContext(ODATA_PATH.DISCARD, session).invoke();
    this._model.refresh();
  }

  /**
   * Finds the card's open session, the one Resume binds to.
   * @param cardInstanceId the card
   * @returns the session, or null when the card has none open
   */
  public async findOpenSession(cardInstanceId: string): Promise<SessionRef | null> {
    const contexts = await this._model
      .bindList(ODATA_PATH.IMPORT_SESSIONS, undefined, undefined, [
        new Filter("cardInstance_ID", FilterOperator.EQ, cardInstanceId),
        new Filter("state", FilterOperator.EQ, SESSION_STATE.OPEN),
      ])
      .requestContexts(0, 1);
    return contexts.length ? this._toSessionRef(contexts[0].getObject()) : null;
  }

  /**
   * Re-reads the session's counts and row tables after a row edit the server
   * re-evaluates, which can move the row to the duplicates.
   * @param session the bound session context
   * @returns resolves once re-read
   */
  public async refreshReview(session: Context): Promise<void> {
    await session.requestSideEffects(["*", "newRows", "duplicateRows"]);
  }

  /**
   * Saves the session, then re-reads the model so the card table and the
   * transaction lists show the import.
   * @param session the bound session context
   * @returns the post-import summary
   */
  public async saveImport(session: Context): Promise<ImportSummary> {
    const operation = this._model.bindContext(ODATA_PATH.SAVE, session);
    await operation.invoke();
    this._model.refresh();
    return operation.getBoundContext().getObject() as ImportSummary;
  }

  /**
   * Opens a session from the card and every uploaded file, in upload order.
   * @param cardInstanceId the selected card
   * @param files the files as read in the browser
   * @returns the new session's id and step
   */
  public async startImport(cardInstanceId: string, files: UploadFile[]): Promise<SessionRef> {
    const operation = this._model.bindContext(ODATA_PATH.START);
    operation.setParameter("cardInstance_ID", cardInstanceId);
    operation.setParameter(
      "files",
      files.map(file => ({ fileName: file.name, fileContent: file.content })),
    );
    await operation.invoke();
    return this._toSessionRef(operation.getBoundContext().getObject());
  }

  /**
   * Records the step the page moved to, so Resume reopens there.
   * @param session the bound session context
   * @param step the wizard step, 1 to 3
   * @returns resolves once written
   */
  public async updateWizardStep(session: Context, step: number): Promise<void> {
    await session.setProperty("wizardStep", step);
  }

  /**
   * Reads a session's id and step.
   * @param session the session object
   * @returns the id and step
   */
  private _toSessionRef(session: unknown): SessionRef {
    const { ID, wizardStep } = session as SessionRef;
    return { ID, wizardStep };
  }
}
