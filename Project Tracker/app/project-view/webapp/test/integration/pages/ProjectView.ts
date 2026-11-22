// Plain OPA5 page object for the Project View FPM page, launched as its own
// component. FE generates the tables' inner ids, so a table is found by view,
// type and the header the page declares, never by an FE-internal id.

import type Dialog from "sap/m/Dialog";
import type ObjectAttribute from "sap/m/ObjectAttribute";
import type ObjectStatus from "sap/m/ObjectStatus";
import type MacroTable from "sap/fe/macros/Table";
import type Control from "sap/ui/core/Control";
import type UI5Element from "sap/ui/core/Element";
import type MdcTable from "sap/ui/mdc/Table";
import Filter from "sap/ui/model/Filter";
import FilterOperator from "sap/ui/model/FilterOperator";
import type Context from "sap/ui/model/odata/v4/Context";
import type ODataModel from "sap/ui/model/odata/v4/ODataModel";
import Opa5 from "sap/ui/test/Opa5";
import EnterText from "sap/ui/test/actions/EnterText";
import Press from "sap/ui/test/actions/Press";
import Ancestor from "sap/ui/test/matchers/Ancestor";
import type Matcher from "sap/ui/test/matchers/Matcher";
import Properties from "sap/ui/test/matchers/Properties";
import PropertyStrictEquals from "sap/ui/test/matchers/PropertyStrictEquals";

import { JOURNEY_FOCUS, JOURNEY_PAGE } from "../../data/constants";
import { buildControlWait, buildControlsWait } from "../../support/opaWaitFor";

/**
 * Waits for the page's table with the given header, then runs next on it.
 * @param opa the running page object
 * @param header the header the view declares for the table
 * @param next what to do with the table
 */
const findTable = (
  opa: Opa5,
  header: string,
  next: (table: MdcTable) => void,
): void => {
  opa.waitFor(
    buildControlsWait(
      {
        controlType: "sap.ui.mdc.Table",
        viewName: JOURNEY_PAGE.VIEW_NAME,
        matchers: new PropertyStrictEquals({ name: "header", value: header }),
        errorMessage: `The "${header}" table did not render`,
      },
      tables => next(tables[0] as MdcTable),
    ),
  );
};

/**
 * Waits for the status cells of the page's table with the given header, then
 * runs next on them.
 * @param opa the running page object
 * @param header the header the view declares for the table
 * @param next what to do with the cells
 */
const findStatusCells = (
  opa: Opa5,
  header: string,
  next: (cells: ObjectStatus[]) => void,
): void => {
  findTable(opa, header, table => {
    opa.waitFor(
      buildControlsWait(
        {
          controlType: "sap.m.ObjectStatus",
          // Ancestor builds a matcher function at runtime; its typing omits that.
          matchers: new Ancestor(table) as unknown as Matcher,
          errorMessage: `The "${header}" table rendered no status cells`,
        },
        cells => next(cells as ObjectStatus[]),
      ),
    );
  });
};

/**
 * Waits for a control of the view until a property reads the given value.
 * @param opa the running page object
 * @param id the control's id in the view
 * @param name the property to read
 * @param value the value the property must reach
 */
const checkProperty = (
  opa: Opa5,
  id: string,
  name: string,
  value: string,
): void => {
  opa.waitFor(
    buildControlWait(
      {
        id,
        viewName: JOURNEY_PAGE.VIEW_NAME,
        matchers: new PropertyStrictEquals({ name, value }),
        errorMessage: `"${id}" never read "${value}" in its ${name}`,
      },
      () => {
        Opa5.assert.ok(true, `"${id}" reads "${value}" in its ${name}`);
      },
    ),
  );
};

/**
 * Waits for a control of the view that the page hides, then asserts it stays hidden.
 * @param opa the running page object
 * @param id the control's id in the view
 * @param label what the control is, for the assertion message
 */
const checkHidden = (opa: Opa5, id: string, label: string): void => {
  opa.waitFor(
    buildControlWait(
      {
        id,
        viewName: JOURNEY_PAGE.VIEW_NAME,
        visible: false,
        errorMessage: `${label} is not in the view`,
      },
      (control: UI5Element) => {
        Opa5.assert.strictEqual(
          (control as Control).getVisible(),
          false,
          `${label} is hidden`,
        );
      },
    ),
  );
};

/**
 * Presses a control of the view, which may sit in one of its open dialogs.
 * @param opa the running page object
 * @param id the control's id in the view
 * @param label what the control is, for the failure message
 */
const pressControl = (opa: Opa5, id: string, label: string): void => {
  opa.waitFor({
    id,
    viewName: JOURNEY_PAGE.VIEW_NAME,
    actions: new Press(),
    errorMessage: `${label} could not be pressed`,
  });
};

/**
 * Waits until one of the page's dialogs reads open or closed. A closed dialog
 * keeps its instance, so it is found but no longer rendered.
 * @param opa the running page object
 * @param id the dialog's id in its fragment
 * @param open whether the dialog must be open
 */
const checkDialogOpen = (opa: Opa5, id: string, open: boolean): void => {
  const state = open ? "open" : "closed";
  const readsState = (control: UI5Element): boolean =>
    (control as Dialog).isOpen() === open;
  opa.waitFor(
    buildControlWait(
      {
        id,
        viewName: JOURNEY_PAGE.VIEW_NAME,
        visible: open,
        matchers: [readsState],
        errorMessage: `"${id}" never read ${state}`,
      },
      () => {
        Opa5.assert.ok(true, `"${id}" is ${state}`);
      },
    ),
  );
};

/**
 * Reads the stored texts of every Activity of one kind, once, into stored.
 * @param control any control bound to the page's OData model
 * @param kind the Activity kind code
 * @param stored holds the read
 * @param stored.texts the texts, empty until the read lands
 */
const readActivityTexts = (
  control: UI5Element,
  kind: string,
  stored: { texts?: string[] },
): void => {
  stored.texts = [];
  void (control.getModel() as ODataModel)
    .bindList(JOURNEY_PAGE.ACTIVITIES_PATH, undefined, undefined, [
      new Filter("kind_code", FilterOperator.EQ, kind),
    ])
    .requestContexts()
    .then(rows => {
      stored.texts = rows.map(
        row =>
          (JSON.parse(row.getProperty("payload") as string) as { text: string })
            .text,
      );
    });
};

Opa5.createPageObjects({
  onTheProjectViewPage: {
    actions: {
      writeFocusText(this: Opa5, text: string): void {
        this.waitFor({
          id: JOURNEY_PAGE.FOCUS_TEXT_AREA_ID,
          viewName: JOURNEY_PAGE.VIEW_NAME,
          actions: new EnterText({ text, clearTextFirst: true }),
          errorMessage: "The Current Focus field never took the text",
        });
      },
      cancelCompletion(this: Opa5): void {
        pressControl(
          this,
          JOURNEY_PAGE.CANCEL_COMPLETION_BUTTON_ID,
          "The completion dialog's Cancel",
        );
      },
      openCompletionDialog(this: Opa5): void {
        pressControl(this, JOURNEY_PAGE.COMPLETE_SPRINT_BUTTON_ID, "Complete");
      },
      openNarrativeEntryDialog(this: Opa5): void {
        pressControl(
          this,
          JOURNEY_PAGE.ADD_NARRATIVE_ENTRY_BUTTON_ID,
          "Add Narrative Entry",
        );
      },
      selectNarrativeKind(this: Opa5, kind: string): void {
        this.waitFor(
          buildControlWait(
            {
              id: JOURNEY_PAGE.NARRATIVE_KIND_SELECT_ID,
              viewName: JOURNEY_PAGE.VIEW_NAME,
              actions: new Press(),
              errorMessage: "The narrative kind picker could not be opened",
            },
            select => {
              this.waitFor({
                controlType: "sap.ui.core.Item",
                searchOpenDialogs: true,
                // Both build matcher functions at runtime; their typing omits that.
                matchers: [
                  new Ancestor(select) as unknown as Matcher,
                  new Properties({ key: kind }) as unknown as Matcher,
                ],
                actions: new Press(),
                errorMessage: `The narrative kind "${kind}" could not be picked`,
              });
            },
          ),
        );
      },
      saveNarrativeEntry(this: Opa5): void {
        pressControl(
          this,
          JOURNEY_PAGE.SAVE_NARRATIVE_ENTRY_BUTTON_ID,
          "The narrative entry's Submit",
        );
      },
      writeNarrativeText(this: Opa5, text: string): void {
        this.waitFor({
          id: JOURNEY_PAGE.NARRATIVE_TEXT_AREA_ID,
          viewName: JOURNEY_PAGE.VIEW_NAME,
          actions: new EnterText({ text, clearTextFirst: true }),
          errorMessage: "The narrative text field never took the text",
        });
      },
      saveFocus(this: Opa5): void {
        this.waitFor({
          id: JOURNEY_PAGE.SAVE_FOCUS_BUTTON_ID,
          viewName: JOURNEY_PAGE.VIEW_NAME,
          actions: new Press(),
          errorMessage: "Save Focus could not be pressed",
        });
      },
    },
    assertions: {
      checkCompletionDialogClosed(this: Opa5): void {
        checkDialogOpen(this, JOURNEY_PAGE.COMPLETION_DIALOG_ID, false);
      },
      checkCompletionWarning(this: Opa5, warning: string): void {
        checkDialogOpen(this, JOURNEY_PAGE.COMPLETION_DIALOG_ID, true);
        checkProperty(
          this,
          JOURNEY_PAGE.INCOMPLETE_STORIES_STRIP_ID,
          "text",
          warning,
        );
      },
      checkNarrativeEntryStored(this: Opa5, kind: string, text: string): void {
        checkDialogOpen(this, JOURNEY_PAGE.NARRATIVE_DIALOG_ID, false);
        // No section renders activity, so the store is read for the entry itself.
        const stored: { texts?: string[] } = {};
        const holdsEntry = (control: UI5Element): boolean => {
          if (!stored.texts) readActivityTexts(control, kind, stored);
          return (stored.texts ?? []).includes(text);
        };
        this.waitFor(
          buildControlWait(
            {
              id: JOURNEY_PAGE.TITLE_ID,
              viewName: JOURNEY_PAGE.VIEW_NAME,
              matchers: [holdsEntry],
              errorMessage: `No ${kind} entry reading "${text}" was stored`,
            },
            () => {
              Opa5.assert.ok(true, `A ${kind} entry reading "${text}" is stored`);
            },
          ),
        );
      },
      checkSprintUnchanged(this: Opa5, name: string, status: string): void {
        checkProperty(this, JOURNEY_PAGE.SPRINT_NAME_ID, "text", name);
        checkProperty(this, JOURNEY_PAGE.SPRINT_STATUS_ID, "text", status);
      },
      checkFocusEmpty(this: Opa5): void {
        checkProperty(
          this,
          JOURNEY_PAGE.FOCUS_TEXT_AREA_ID,
          "value",
          JOURNEY_FOCUS.EMPTY_TEXT,
        );
        checkProperty(
          this,
          JOURNEY_PAGE.FOCUS_EMPTY_STATE_ID,
          "text",
          JOURNEY_FOCUS.EMPTY_STATE_LABEL,
        );
        checkHidden(
          this,
          JOURNEY_PAGE.FOCUS_CHANGED_AT_ID,
          "The focus change date",
        );
      },
      checkFocusSaved(this: Opa5, text: string, savedAfter: number): void {
        checkProperty(this, JOURNEY_PAGE.FOCUS_TEXT_AREA_ID, "value", text);
        // The date must be this save's, not one the seed or a stale cache holds.
        const holdsSaveDate = (control: UI5Element): boolean => {
          const changedAt = (control.getBindingContext() as Context | undefined)
            ?.getProperty("currentFocusChangedAt") as string | null | undefined;
          return (
            (control as ObjectAttribute).getText() !== "" &&
            !!changedAt &&
            Date.parse(changedAt) >= savedAfter
          );
        };
        this.waitFor(
          buildControlWait(
            {
              id: JOURNEY_PAGE.FOCUS_CHANGED_AT_ID,
              viewName: JOURNEY_PAGE.VIEW_NAME,
              matchers: [holdsSaveDate],
              errorMessage: "The focus never showed the date of this save",
            },
            control => {
              Opa5.assert.ok(
                true,
                `The focus shows its change date "${(control as ObjectAttribute).getText()}"`,
              );
            },
          ),
        );
        checkHidden(
          this,
          JOURNEY_PAGE.FOCUS_EMPTY_STATE_ID,
          "The no-focus text",
        );
      },
      checkWorkspaceTitle(this: Opa5, name: string): void {
        this.waitFor(
          buildControlWait(
            {
              id: JOURNEY_PAGE.TITLE_ID,
              viewName: JOURNEY_PAGE.VIEW_NAME,
              matchers: new PropertyStrictEquals({ name: "text", value: name }),
              errorMessage: `The page never bound to the "${name}" workspace`,
            },
            () => {
              Opa5.assert.ok(true, `The page is bound to "${name}"`);
            },
          ),
        );
      },
      checkNextActionLabels(
        this: Opa5,
        status: string,
        kind: string,
        tier: string,
      ): void {
        checkProperty(this, JOURNEY_PAGE.NEXT_ACTION_STATUS_ID, "text", status);
        checkProperty(this, JOURNEY_PAGE.NEXT_ACTION_KIND_ID, "text", kind);
        checkProperty(
          this,
          JOURNEY_PAGE.NEXT_ACTION_HEADER_ID,
          "statusText",
          tier,
        );
        checkHidden(
          this,
          JOURNEY_PAGE.EMPTY_STATE_ID,
          "The no-next-action text",
        );
      },
      checkNextActionAttributes(
        this: Opa5,
        stageTitle: string,
        stageText: string,
        driverTitle: string,
      ): void {
        checkProperty(
          this,
          JOURNEY_PAGE.NEXT_ACTION_STAGE_ID,
          "title",
          stageTitle,
        );
        checkProperty(
          this,
          JOURNEY_PAGE.NEXT_ACTION_STAGE_ID,
          "text",
          stageText,
        );
        checkProperty(
          this,
          JOURNEY_PAGE.NEXT_ACTION_DRIVER_ID,
          "title",
          driverTitle,
        );
      },
      checkReadSucceeded(this: Opa5): void {
        checkHidden(
          this,
          JOURNEY_PAGE.READ_FAILED_STRIP_ID,
          "The read failure strip",
        );
      },
      checkTableColumns(
        this: Opa5,
        header: string,
        columns: readonly string[],
      ): void {
        findTable(this, header, table => {
          Opa5.assert.deepEqual(
            table.getColumns().map(column => column.getHeader()),
            columns,
            `The "${header}" table shows its declared columns in order`,
          );
        });
      },
      checkTableCellIcons(
        this: Opa5,
        header: string,
        icons: readonly string[],
      ): void {
        findStatusCells(this, header, cells => {
          Opa5.assert.deepEqual(
            cells
              .map(cell => cell.getIcon())
              .filter(icon => icon !== "")
              .sort(),
            icons,
            `The "${header}" table marks its status cells with icons`,
          );
        });
      },
      checkTableCellTexts(
        this: Opa5,
        header: string,
        texts: readonly string[],
      ): void {
        findStatusCells(this, header, cells => {
          Opa5.assert.deepEqual(
            cells
              .map(cell => cell.getText())
              .filter(text => text !== "")
              .sort(),
            texts,
            `The "${header}" table labels its status cells`,
          );
        });
      },
      checkTableRowCount(this: Opa5, id: string, count: number): void {
        const holdsCount = (control: UI5Element): boolean =>
          (control as MacroTable).getCount() === count;
        this.waitFor(
          buildControlWait(
            {
              id,
              viewName: JOURNEY_PAGE.VIEW_NAME,
              matchers: [holdsCount],
              errorMessage: `The "${id}" table never held ${count} row(s)`,
            },
            () => {
              Opa5.assert.ok(true, `The "${id}" table holds ${count} row(s)`);
            },
          ),
        );
      },
    },
  },
});
