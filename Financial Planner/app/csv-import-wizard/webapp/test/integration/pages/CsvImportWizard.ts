// Rows are found by their bound values, not ids: the tables' inner ids are
// generated and change whenever an annotation does.

import type Button from "sap/m/Button";
import type ColumnListItem from "sap/m/ColumnListItem";
import type ComboBox from "sap/m/ComboBox";
import type Dialog from "sap/m/Dialog";
import type GroupHeaderListItem from "sap/m/GroupHeaderListItem";
import type IconTabFilter from "sap/m/IconTabFilter";
import type ProgressIndicator from "sap/m/ProgressIndicator";
import type ResponsiveTable from "sap/m/Table";
import type Title from "sap/m/Title";
import type Wizard from "sap/m/Wizard";
import type UI5Element from "sap/ui/core/Element";
import type MdcTable from "sap/ui/mdc/Table";
import type Context from "sap/ui/model/Context";
import Opa5 from "sap/ui/test/Opa5";
import type {
  Matcher,
  MultiControlSelector,
  SingleControlSelector,
} from "sap/ui/test/Opa5";
import EnterText from "sap/ui/test/actions/EnterText";
import Press from "sap/ui/test/actions/Press";
import Ancestor from "sap/ui/test/matchers/Ancestor";
import PropertyStrictEquals from "sap/ui/test/matchers/PropertyStrictEquals";
import {
  buildControlWait,
  buildControlsWait,
} from "com/financialplanner/shared/test/support/opaWaitFor";

import { JOURNEY_CONTROL, JOURNEY_PAGE } from "../../data/constants";
import { seedJourneyCards } from "../../support/journeyCards";
import type {
  ConfirmCounts,
  FrameWindow,
  ReviewProgress,
} from "../../support/types";

const VIEW_NAME = JOURNEY_PAGE.VIEW_NAME;
const LAYOUT_SETTLE_MS = 1000;

/**
 * Waits for the controls a selector names and records that they were found.
 * @param opa the running page object
 * @param selector which controls to wait for, matchers carrying the expectation
 * @param message what finding them proves
 */
const confirmWait = (
  opa: Opa5,
  selector: MultiControlSelector | SingleControlSelector,
  message: string,
): void => {
  const wait = { ...selector };
  wait.success = () => Opa5.assert.ok(true, message);
  opa.waitFor(wait);
};

/**
 * Reads a control's rendered text, the way a macros Field shows its value.
 * @param control the control
 * @returns its trimmed DOM text
 */
const readShownText = (control: UI5Element): string =>
  control.getDomRef()?.textContent?.trim() ?? "";

/**
 * Reads the value a macros Field shows, without the status icon's hidden label.
 * @param control the macros Field
 * @returns its text
 */
const readFieldText = (control: UI5Element): string => {
  const shown = control.getDomRef()?.cloneNode(true) as HTMLElement | undefined;
  shown
    ?.querySelectorAll(".sapUiInvisibleText, .sapUiPseudoInvisibleText")
    .forEach(hidden => hidden.remove());
  return shown?.textContent?.trim() ?? "";
};

/**
 * Waits for a macros Table, then runs next on its mdc table and the rendered table.
 * @param opa the running page object
 * @param macroId the macro's view-local id
 * @param next what to do with the tables
 */
const findMacroTable = (
  opa: Opa5,
  macroId: string,
  next: (mdc: MdcTable, inner: ResponsiveTable) => void,
): void => {
  opa.waitFor(
    buildControlWait(
      {
        id: macroId,
        viewName: VIEW_NAME,
        errorMessage: `The ${macroId} table did not render`,
      },
      control => {
        const mdc = control.getAggregation("content") as MdcTable;
        next(mdc, mdc.getAggregation("_content") as ResponsiveTable);
      },
    ),
  );
};

/**
 * Waits for the row of a macros Table whose bound values match, then runs next on it.
 * @param opa the running page object
 * @param macroId the macro's view-local id
 * @param matches whether a row's binding context is the one wanted
 * @param next what to do with the row
 */
const findRow = (
  opa: Opa5,
  macroId: string,
  matches: (row: Context) => boolean,
  next: (row: ColumnListItem) => void,
): void => {
  findMacroTable(opa, macroId, (_mdc, inner) => {
    opa.waitFor(
      buildControlsWait(
        {
          controlType: "sap.m.ColumnListItem",
          viewName: VIEW_NAME,
          matchers: [
            new Ancestor(inner) as unknown as Matcher,
            (control: UI5Element) => {
              const context = control.getBindingContext();
              return Boolean(context) && matches(context as Context);
            },
          ],
          errorMessage: `The ${macroId} table has no such row`,
        },
        rows => next(rows[0] as ColumnListItem),
      ),
    );
  });
};

/**
 * Finds a New-table row by its amount, which the journey's rows hold apart.
 * @param opa the running page object
 * @param amount the row's amount
 * @param next what to do with the row
 */
const findNewRow = (
  opa: Opa5,
  amount: number,
  next: (row: ColumnListItem) => void,
): void => {
  findRow(
    opa,
    JOURNEY_CONTROL.NEW_TABLE,
    row => Number(row.getProperty("amount")) === amount,
    next,
  );
};

/**
 * Finds an Excluded-table row by text in its raw cells: an excluded row has no parsed amount.
 * @param opa the running page object
 * @param text text the row's raw cells hold
 * @param next what to do with the row
 */
const findExcludedRow = (
  opa: Opa5,
  text: string,
  next: (row: ColumnListItem) => void,
): void => {
  findRow(
    opa,
    JOURNEY_CONTROL.EXCLUDED_TABLE,
    row => String(row.getProperty("rawLine")).includes(text),
    next,
  );
};

/**
 * Finds a card-table row by its cardholder.
 * @param opa the running page object
 * @param holder the card's cardholder name
 * @param next what to do with the row
 */
const findCardRow = (
  opa: Opa5,
  holder: string,
  next: (row: ColumnListItem) => void,
): void => {
  findRow(
    opa,
    JOURNEY_CONTROL.CARD_TABLE,
    row => row.getProperty("cardholderName") === holder,
    next,
  );
};

/**
 * Waits for the editor of a New-table row bound to path, then runs the selector's actions on it.
 * @param opa the running page object
 * @param amount the row's amount
 * @param path the bound property
 * @param wait what to do with the editor: actions, or a check
 * @param wait.actions the actions to run on it
 * @param wait.confirm the assertion run on it
 */
const findRowEditor = (
  opa: Opa5,
  amount: number,
  path: string,
  wait: {
    actions?: EnterText | Press;
    confirm?: (control: UI5Element) => boolean;
  },
): void => {
  findNewRow(opa, amount, row => {
    opa.waitFor(
      buildControlsWait(
        {
          controlType: "sap.m.InputBase",
          matchers: [
            new Ancestor(row) as unknown as Matcher,
            (control: UI5Element) =>
              [
                control.getBindingPath("value"),
                control.getBindingPath("selectedKey"),
              ].includes(path) && (wait.confirm ? wait.confirm(control) : true),
          ],
          actions: wait.actions,
          errorMessage: `The row at ${amount} has no ${path} editor as expected`,
        },
        editors =>
          Opa5.assert.ok(
            editors.length > 0,
            `Row at ${amount}: ${path} editor`,
          ),
      ),
    );
  });
};

/**
 * Builds a CSV file in the app frame's realm, so its file inputs accept it.
 * @param name the file name
 * @param content the CSV text
 * @returns the frame and a transfer holding the file
 */
const buildFrameTransfer = (
  name: string,
  content: string,
): { frame: FrameWindow; transfer: DataTransfer } => {
  const frame = Opa5.getWindow() as unknown as FrameWindow;
  const transfer = new frame.DataTransfer();
  transfer.items.add(new frame.File([content], name, { type: "text/csv" }));
  return { frame, transfer };
};

/**
 * Presses the button with the given text inside a macros Table.
 * @param opa the running page object
 * @param macroId the macro's view-local id
 * @param text the button's text
 */
const runTableButton = (opa: Opa5, macroId: string, text: string): void => {
  findMacroTable(opa, macroId, mdc => {
    opa.waitFor({
      controlType: "sap.m.Button",
      viewName: VIEW_NAME,
      matchers: [
        new PropertyStrictEquals({ name: "text", value: text }),
        new Ancestor(mdc) as unknown as Matcher,
      ],
      actions: new Press(),
      errorMessage: `The ${macroId} table offers no "${text}" button`,
    });
  });
};

/**
 * Waits for an open message box showing text, then runs next on it.
 * @param opa the running page object
 * @param text what the box says
 * @param next what to do with it
 */
const findMessageBox = (
  opa: Opa5,
  text: string,
  next: (dialog: Dialog) => void,
): void => {
  opa.waitFor(
    buildControlsWait(
      {
        controlType: "sap.m.Dialog",
        searchOpenDialogs: true,
        matchers: [
          (control: UI5Element) =>
            (control as Dialog).getType() === "Message" &&
            readShownText(control).includes(text),
        ],
        errorMessage: `No message box says "${text}"`,
      },
      dialogs => next(dialogs[0] as Dialog),
    ),
  );
};

/**
 * Reads the headers of the columns a table renders in the row itself, leaving out
 * any it moved below the row or hid behind a details toggle.
 * @param inner the rendered table
 * @returns the headers, in column order
 */
const readHeadersInRow = (inner: ResponsiveTable): string[] =>
  inner
    .getColumns()
    .filter(column => {
      const header = column.getDomRef() as HTMLElement | null;
      return (
        column.getVisible() &&
        !(column as unknown as { isPopin(): boolean }).isPopin() &&
        (header?.offsetWidth ?? 0) > 0
      );
    })
    .map(column =>
      (column.getHeader() as unknown as { getText(): string }).getText(),
    );

/**
 * Builds a check that a table's header layout has settled, so a laptop-width
 * assertion never reads the columns before the narrow ones drop out of the row.
 * @returns a check, true once which headers are drawn has held for a second
 */
const buildLayoutSettledCheck = (): ((inner: ResponsiveTable) => boolean) => {
  let layout = "";
  let since = 0;
  return inner => {
    const current = [
      inner.getDomRef()?.clientWidth,
      ...inner.getColumns().map(column => Boolean(column.getDomRef())),
    ].join();
    if (current !== layout) {
      layout = current;
      since = Date.now();
    }
    return Boolean(inner.getDomRef()) && Date.now() - since >= LAYOUT_SETTLE_MS;
  };
};

/**
 * Tells whether a row shows the button with the given text in its own line.
 * @param row the table row
 * @param text the button's text
 * @returns true when the button is drawn, with a width, inside the row line
 */
const isButtonInRow = (row: ColumnListItem, text: string): boolean => {
  const button = row.findAggregatedObjects(
    true,
    control =>
      control.isA("sap.m.Button") && (control as Button).getText() === text,
  )[0] as Button | undefined;
  const shown = button?.getDomRef() as HTMLElement | null | undefined;
  return (
    (shown?.offsetWidth ?? 0) > 0 &&
    shown?.closest("tr")?.id === row.getId()
  );
};

/**
 * Waits until a macros Table's rendered table is drawn as drawn wants, then runs next on it.
 * @param opa the running page object
 * @param macroId the macro's view-local id
 * @param drawn whether the rendered table is ready to be read
 * @param next what to do with it
 */
const findDrawnTable = (
  opa: Opa5,
  macroId: string,
  drawn: (inner: ResponsiveTable) => boolean,
  next: (inner: ResponsiveTable) => void,
): void => {
  const readInner = (control: UI5Element): ResponsiveTable =>
    (control.getAggregation("content") as MdcTable).getAggregation(
      "_content",
    ) as ResponsiveTable;
  opa.waitFor(
    buildControlWait(
      {
        id: macroId,
        viewName: VIEW_NAME,
        matchers: [(control: UI5Element) => drawn(readInner(control))],
        errorMessage: `The ${macroId} table was never drawn`,
      },
      control => next(readInner(control)),
    ),
  );
};

/**
 * Reads the item rows of a rendered table, without its group headers.
 * @param inner the rendered table
 * @returns the rows
 */
const readItemRows = (inner: ResponsiveTable): ColumnListItem[] =>
  inner
    .getItems()
    .filter(item => item.isA("sap.m.ColumnListItem")) as ColumnListItem[];

Opa5.createPageObjects({
  onTheCsvImportWizardPage: {
    actions: {
      seedJourneyCards(this: Opa5): void {
        let seeded = false;
        let seeding: Promise<void> | null = null;
        this.waitFor({
          check: () => {
            seeding ??= seedJourneyCards().then(() => {
              seeded = true;
            });
            return seeded;
          },
          errorMessage: "The journey cards could not be created",
        });
      },
      selectCardRow(this: Opa5, holder: string): void {
        findCardRow(this, holder, row => {
          this.waitFor({
            controlType: "sap.m.RadioButton",
            viewName: VIEW_NAME,
            matchers: new Ancestor(row) as unknown as Matcher,
            actions: new Press(),
            errorMessage: `The card of ${holder} cannot be selected`,
          });
        });
      },
      selectNewRow(this: Opa5, amount: number): void {
        findNewRow(this, amount, row => {
          this.waitFor({
            controlType: "sap.m.CheckBox",
            viewName: VIEW_NAME,
            matchers: new Ancestor(row) as unknown as Matcher,
            actions: new Press(),
            errorMessage: `The New row at ${amount} cannot be selected`,
          });
        });
      },
      addUploadFile(this: Opa5, name: string, content: string): void {
        this.waitFor(
          buildControlWait(
            {
              id: JOURNEY_CONTROL.FILE_UPLOADER,
              viewName: VIEW_NAME,
              errorMessage: "The file picker did not render",
            },
            uploader => {
              const { frame, transfer } = buildFrameTransfer(name, content);
              const input = frame.document.getElementById(
                `${uploader.getId()}-fu`,
              ) as HTMLInputElement;
              input.files = transfer.files;
              input.dispatchEvent(new frame.Event("change", { bubbles: true }));
            },
          ),
        );
      },
      addDroppedFile(this: Opa5, name: string, content: string): void {
        this.waitFor(
          buildControlWait(
            {
              id: JOURNEY_CONTROL.DROP_ZONE,
              viewName: VIEW_NAME,
              errorMessage: "The drop zone did not render",
            },
            zone => {
              const { frame, transfer } = buildFrameTransfer(name, content);
              zone.getDomRef()?.dispatchEvent(
                new frame.DragEvent("drop", {
                  dataTransfer: transfer,
                  bubbles: true,
                  cancelable: true,
                }),
              );
            },
          ),
        );
      },
      runPageButton(this: Opa5, buttonId: string): void {
        this.waitFor({
          id: buttonId,
          viewName: VIEW_NAME,
          actions: new Press(),
          errorMessage: `The ${buttonId} button cannot be pressed`,
        });
      },
      runDialogButton(this: Opa5, buttonId: string): void {
        this.waitFor({
          id: buttonId,
          viewName: VIEW_NAME,
          searchOpenDialogs: true,
          actions: new Press(),
          errorMessage: `The dialog's ${buttonId} button cannot be pressed`,
        });
      },
      runNewTableAction(this: Opa5, text: string): void {
        runTableButton(this, JOURNEY_CONTROL.NEW_TABLE, text);
      },
      runRowAction(this: Opa5, amount: number, text: string): void {
        findNewRow(this, amount, row => {
          this.waitFor({
            controlType: "sap.m.Button",
            viewName: VIEW_NAME,
            matchers: [
              new PropertyStrictEquals({ name: "text", value: text }),
              new Ancestor(row) as unknown as Matcher,
            ],
            actions: new Press(),
            errorMessage: `The row at ${amount} offers no "${text}" action`,
          });
        });
      },
      writeRowValue(
        this: Opa5,
        amount: number,
        path: string,
        text: string,
      ): void {
        findRowEditor(this, amount, path, {
          actions: new EnterText({ text, pressEnterKey: true }),
        });
      },
      writeExcludedCorrection(
        this: Opa5,
        rowText: string,
        path: string,
        text: string,
      ): void {
        findExcludedRow(this, rowText, row => {
          this.waitFor({
            controlType: "sap.m.Input",
            viewName: VIEW_NAME,
            matchers: [
              new Ancestor(row) as unknown as Matcher,
              (control: UI5Element) => control.getBindingPath("value") === path,
            ],
            actions: new EnterText({ text, pressEnterKey: true }),
            errorMessage: `The Excluded row "${rowText}" has no ${path} input`,
          });
        });
      },
      runExcludedRowAction(this: Opa5, rowText: string, text: string): void {
        findExcludedRow(this, rowText, row => {
          this.waitFor({
            controlType: "sap.m.Button",
            viewName: VIEW_NAME,
            matchers: [
              new PropertyStrictEquals({ name: "text", value: text }),
              new Ancestor(row) as unknown as Matcher,
            ],
            actions: new Press(),
            errorMessage: `The Excluded row "${rowText}" offers no "${text}" action`,
          });
        });
      },
      writeDialogName(this: Opa5, text: string): void {
        this.waitFor({
          id: JOURNEY_CONTROL.CREATE_NAME,
          viewName: VIEW_NAME,
          searchOpenDialogs: true,
          actions: new EnterText({ text }),
          errorMessage: "The create dialog has no name input",
        });
      },
      openReviewTab(this: Opa5, tabId: string): void {
        this.waitFor({
          id: tabId,
          viewName: VIEW_NAME,
          actions: new Press(),
          errorMessage: `The ${tabId} tab cannot be opened`,
        });
      },
      closeMessageBox(this: Opa5, text: string): void {
        findMessageBox(this, text, dialog => {
          this.waitFor({
            controlType: "sap.m.Button",
            searchOpenDialogs: true,
            matchers: new Ancestor(dialog) as unknown as Matcher,
            actions: new Press(),
            errorMessage: `The message box "${text}" cannot be closed`,
          });
        });
      },
    },
    assertions: {
      checkTableColumns(
        this: Opa5,
        macroId: string,
        headers: readonly string[],
      ): void {
        findMacroTable(this, macroId, mdc => {
          Opa5.assert.deepEqual(
            mdc
              .getColumns()
              .filter(column => column.getVisible())
              .map(column => column.getHeader()),
            headers,
            `The ${macroId} table shows its declared columns in order`,
          );
        });
      },
      checkColumnsKeptInRow(
        this: Opa5,
        macroId: string,
        headers: readonly string[],
      ): void {
        findDrawnTable(
          this,
          macroId,
          buildLayoutSettledCheck(),
          inner =>
            Opa5.assert.deepEqual(
              headers.filter(
                header => !readHeadersInRow(inner).includes(header),
              ),
              [],
              `The ${macroId} table keeps its high-importance columns in the row`,
            ),
        );
      },
      checkRowActionShown(this: Opa5, macroId: string, text: string): void {
        const isSettled = buildLayoutSettledCheck();
        findDrawnTable(
          this,
          macroId,
          inner =>
            isSettled(inner) &&
            readItemRows(inner).some(row => Boolean(row.getDomRef())),
          inner =>
            Opa5.assert.deepEqual(
              readItemRows(inner)
                .filter(row => !isButtonInRow(row, text))
                .map(row =>
                  String(row.getBindingContext()?.getProperty("amount")),
                ),
              [],
              `Every ${macroId} row shows its "${text}" action in the row`,
            ),
        );
      },
      checkReviewTableTools(this: Opa5, macroId: string, title: string): void {
        findMacroTable(this, macroId, (mdc, inner) => {
          const toolbarTitle = inner
            .getHeaderToolbar()
            ?.getContent()
            .find(control => control.isA("sap.m.Title")) as Title | undefined;
          Opa5.assert.strictEqual(
            toolbarTitle?.getText(),
            title,
            `${macroId} title carries its row count`,
          );
          confirmWait(
            this,
            {
              controlType: "sap.m.SearchField",
              viewName: VIEW_NAME,
              matchers: new Ancestor(mdc) as unknown as Matcher,
              errorMessage: `${macroId} shows no search field`,
            },
            `${macroId} shows a search field`,
          );
          Opa5.assert.ok(
            (mdc.getP13nMode() as string[]).includes("Column"),
            `${macroId} offers column personalization`,
          );
        });
      },
      checkNewRowsGrouped(this: Opa5, description: string): void {
        findMacroTable(this, JOURNEY_CONTROL.NEW_TABLE, (_mdc, inner) => {
          confirmWait(
            this,
            {
              controlType: "sap.m.GroupHeaderListItem",
              viewName: VIEW_NAME,
              matchers: [
                new Ancestor(inner) as unknown as Matcher,
                (control: UI5Element) =>
                  (control as GroupHeaderListItem)
                    .getTitle()
                    .includes(description),
              ],
              errorMessage: `The New table shows no group for "${description}"`,
            },
            `The New rows are grouped under "${description}"`,
          );
        });
      },
      checkCardImportState(this: Opa5, holder: string, text: string): void {
        findCardRow(this, holder, row => {
          confirmWait(
            this,
            {
              controlType: "sap.fe.macros.Field",
              viewName: VIEW_NAME,
              matchers: [
                new Ancestor(row) as unknown as Matcher,
                (control: UI5Element) =>
                  control.getBindingContext()?.getPath() ===
                  row.getBindingContext()?.getPath(),
                (control: UI5Element) =>
                  row.getCells().indexOf(control as never) ===
                  row.getCells().length - 1,
                (control: UI5Element) => readFieldText(control) === text,
              ],
              errorMessage: `The card of ${holder} never read "${text}" under Import`,
            },
            `The card of ${holder} reads "${text}" under Import`,
          );
        });
      },
      checkButtonEnabled(this: Opa5, buttonId: string, enabled: boolean): void {
        confirmWait(
          this,
          {
            id: buttonId,
            viewName: VIEW_NAME,
            enabled: false,
            matchers: new PropertyStrictEquals({
              name: "enabled",
              value: enabled,
            }),
            errorMessage: `${buttonId} never turned ${enabled ? "enabled" : "disabled"}`,
          },
          `${buttonId} is ${enabled ? "enabled" : "disabled"}`,
        );
      },
      checkFileNames(this: Opa5, text: string): void {
        confirmWait(
          this,
          {
            id: JOURNEY_CONTROL.FILE_NAMES,
            viewName: VIEW_NAME,
            matchers: new PropertyStrictEquals({ name: "text", value: text }),
            errorMessage: `The picked files never read "${text}"`,
          },
          `The picked files read "${text}"`,
        );
      },
      checkWizardProgress(this: Opa5, step: number): void {
        confirmWait(
          this,
          {
            id: JOURNEY_CONTROL.WIZARD,
            viewName: VIEW_NAME,
            matchers: [
              (control: UI5Element) =>
                (control as Wizard).getProgress() === step,
            ],
            errorMessage: `The wizard never reached step ${step}`,
          },
          `The wizard is at step ${step}`,
        );
      },
      checkTabCount(this: Opa5, tabId: string, count: string): void {
        confirmWait(
          this,
          {
            id: tabId,
            viewName: VIEW_NAME,
            matchers: [
              (control: UI5Element) =>
                (control as IconTabFilter).getCount() === count,
            ],
            errorMessage: `${tabId} badge never read ${count}`,
          },
          `${tabId} badge reads ${count}`,
        );
      },
      checkReviewProgress(this: Opa5, progress: ReviewProgress): void {
        const fields: [string, string][] = [
          [JOURNEY_CONTROL.CLEARED_COUNT, progress.CLEARED],
          [JOURNEY_CONTROL.NEW_COUNT, progress.NEW],
          [JOURNEY_CONTROL.CLEARED_AMOUNT, progress.CLEARED_AMOUNT],
        ];
        for (const [fieldId, text] of fields) {
          confirmWait(
            this,
            {
              id: fieldId,
              viewName: VIEW_NAME,
              matchers: [
                (control: UI5Element) => readShownText(control) === text,
              ],
              errorMessage: `${fieldId} never read ${text}`,
            },
            `${fieldId} reads ${text}`,
          );
        }
        confirmWait(
          this,
          {
            id: JOURNEY_CONTROL.PROGRESS,
            viewName: VIEW_NAME,
            matchers: [
              (control: UI5Element) =>
                (control as ProgressIndicator).getPercentValue() ===
                progress.PERCENT,
            ],
            errorMessage: `The progress bar never reached ${progress.PERCENT}`,
          },
          `The progress bar is at ${progress.PERCENT}`,
        );
      },
      checkConfirmCounts(this: Opa5, counts: ConfirmCounts): void {
        const fields: [string, string][] = [
          [JOURNEY_CONTROL.TO_IMPORT, counts.TO_IMPORT],
          [JOURNEY_CONTROL.DUPLICATES_SKIPPED, counts.DUPLICATES_SKIPPED],
          [JOURNEY_CONTROL.EXCLUDED, counts.EXCLUDED],
          [JOURNEY_CONTROL.PENDING_SKIPPED, counts.PENDING_SKIPPED],
        ];
        for (const [fieldId, text] of fields) {
          confirmWait(
            this,
            {
              id: fieldId,
              viewName: VIEW_NAME,
              matchers: [
                (control: UI5Element) => readShownText(control) === text,
              ],
              errorMessage: `${fieldId} never read ${text}`,
            },
            `${fieldId} reads ${text}`,
          );
        }
      },
      checkRowCardOptions(
        this: Opa5,
        amount: number,
        cardId: string,
        optionIds: readonly string[],
      ): void {
        findRowEditor(this, amount, "cardInstance_ID", {
          confirm: control => {
            const box = control as ComboBox;
            const keys = box.getItems().map(item => item.getKey());
            return (
              box.getSelectedKey() === cardId &&
              [...keys].sort().join() === [...optionIds].sort().join()
            );
          },
        });
      },
      checkRowCardHolders(
        this: Opa5,
        amount: number,
        holderById: Readonly<Record<string, string>>,
      ): void {
        findNewRow(this, amount, row => {
          this.waitFor(
            buildControlsWait(
              {
                controlType: "sap.m.ComboBox",
                matchers: [
                  new Ancestor(row) as unknown as Matcher,
                  (control: UI5Element) =>
                    control.getBindingPath("selectedKey") === "cardInstance_ID" &&
                    (control as ComboBox).getItems().length ===
                      Object.keys(holderById).length,
                ],
                errorMessage: `The row at ${amount} never listed its cards`,
              },
              boxes =>
                Opa5.assert.deepEqual(
                  (boxes[0] as ComboBox)
                    .getItems()
                    .filter(
                      item => !item.getText().includes(holderById[item.getKey()]),
                    )
                    .map(item => item.getText()),
                  [],
                  `Each Card choice on the row at ${amount} names its cardholder`,
                ),
            ),
          );
        });
      },
      checkRowValue(
        this: Opa5,
        amount: number,
        path: string,
        text: string,
      ): void {
        findRowEditor(this, amount, path, {
          confirm: control => (control as ComboBox).getValue() === text,
        });
      },
      checkRowVendorOffered(
        this: Opa5,
        amount: number,
        vendorName: string,
      ): void {
        findRowEditor(this, amount, "vendor_ID", {
          confirm: control =>
            (control as ComboBox)
              .getItems()
              .some(item => item.getText() === vendorName),
        });
      },
      checkRowEditable(
        this: Opa5,
        amount: number,
        path: string,
        editable: boolean,
      ): void {
        findRowEditor(this, amount, path, {
          confirm: control => (control as ComboBox).getEditable() === editable,
        });
      },
      checkMessageBoxShown(this: Opa5, text: string): void {
        findMessageBox(this, text, dialog =>
          Opa5.assert.ok(dialog.isOpen(), `A message box says "${text}"`),
        );
      },
      checkCreateDialog(
        this: Opa5,
        title: string,
        needsCategory: boolean,
      ): void {
        this.waitFor(
          buildControlWait(
            {
              id: JOURNEY_CONTROL.CREATE_DIALOG,
              viewName: VIEW_NAME,
              searchOpenDialogs: true,
              errorMessage: "The create dialog did not open",
            },
            control => {
              const dialog = control as Dialog;
              Opa5.assert.strictEqual(
                dialog.getTitle(),
                title,
                "The create dialog names what it creates",
              );
              const pickers = dialog.findAggregatedObjects(true, child =>
                child.getId().endsWith(JOURNEY_CONTROL.CREATE_CATEGORY),
              ) as ComboBox[];
              Opa5.assert.strictEqual(
                pickers[0]?.getVisible(),
                needsCategory,
                `The category picker ${needsCategory ? "shows" : "stays hidden"}`,
              );
            },
          ),
        );
      },
      checkDialogClosed(this: Opa5, dialogId: string): void {
        confirmWait(
          this,
          {
            id: dialogId,
            viewName: VIEW_NAME,
            visible: false,
            matchers: [(control: UI5Element) => !(control as Dialog).isOpen()],
            errorMessage: `${dialogId} never closed`,
          },
          `${dialogId} is closed`,
        );
      },
      checkResumeDialogOpen(this: Opa5, title: string): void {
        this.waitFor(
          buildControlWait(
            {
              id: JOURNEY_CONTROL.RESUME_DIALOG,
              viewName: VIEW_NAME,
              searchOpenDialogs: true,
              errorMessage: "The Resume or Discard dialog did not open",
            },
            control => {
              Opa5.assert.strictEqual(
                (control as Dialog).getTitle(),
                title,
                "The dialog asks about the open import",
              );
            },
          ),
        );
      },
    },
  },
});
