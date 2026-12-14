// A table is reached by its macro id; its cells carry no id of ours, so they
// are read by control type. An FE action dialog is found by the action's name;
// the page's own dialogs by their fragment ids, a story row by its model path.

import type CheckBox from "sap/m/CheckBox";
import type ColumnListItem from "sap/m/ColumnListItem";
import type Dialog from "sap/m/Dialog";
import type GenericTag from "sap/m/GenericTag";
import type Input from "sap/m/Input";
import InstanceManager from "sap/m/InstanceManager";
import type List from "sap/m/List";
import type ListItemBase from "sap/m/ListItemBase";
import type MessageStrip from "sap/m/MessageStrip";
import type SegmentedButton from "sap/m/SegmentedButton";
import type Select from "sap/m/Select";
import type StandardListItem from "sap/m/StandardListItem";
import type Table from "sap/m/Table";
import type Title from "sap/m/Title";
import type CardHeader from "sap/f/cards/Header";
import type ManagedObject from "sap/ui/base/ManagedObject";
import type Control from "sap/ui/core/Control";
import UI5Element from "sap/ui/core/Element";
import Messaging from "sap/ui/core/Messaging";
import HashChanger from "sap/ui/core/routing/HashChanger";
import type MdcField from "sap/ui/mdc/Field";
import type MdcTable from "sap/ui/mdc/Table";
import type Context from "sap/ui/model/Context";
import Filter from "sap/ui/model/Filter";
import FilterOperator from "sap/ui/model/FilterOperator";
import Sorter from "sap/ui/model/Sorter";
import type ODataListBinding from "sap/ui/model/odata/v4/ODataListBinding";
import type ODataModel from "sap/ui/model/odata/v4/ODataModel";
import Opa5 from "sap/ui/test/Opa5";
import type { Action } from "sap/ui/test/Opa5";
import Drag from "sap/ui/test/actions/Drag";
import Drop from "sap/ui/test/actions/Drop";
import EnterText from "sap/ui/test/actions/EnterText";
import Press from "sap/ui/test/actions/Press";
import Ancestor from "sap/ui/test/matchers/Ancestor";
import BindingPath from "sap/ui/test/matchers/BindingPath";
import type Matcher from "sap/ui/test/matchers/Matcher";
import Properties from "sap/ui/test/matchers/Properties";

import {
  ACTION_DIALOG,
  CHAIN,
  DIALOGS,
  FOCUS,
  GATE,
  PAGE,
  TABLES,
} from "../../data/page/constants";
import { buildControlWait, buildControlsWait } from "../../support/opaWaitFor";
import type {
  PlanningRowFields,
  StoredStory,
  TableExpectation,
} from "../../support/types";

/** The page's binding context when the write tests began, to prove no reload. */
const kept: { context?: Context | null; batches?: number } = {};

/**
 * Reads a control's text, or none for a control that carries no text.
 * @param control any control
 * @returns its text, or undefined
 */
const readText = (control: ManagedObject): string | undefined =>
  (control as unknown as { getText?: () => string }).getText?.();

/**
 * Reads every status a control renders as "text|state|icon or none", sorted,
 * so a criticality FE drops or an icon it adds shows as a different string.
 * @param control the control whose statuses are read
 * @returns the sorted descriptors
 */
const readStatusCells = (control: ManagedObject): string[] =>
  control
    .findAggregatedObjects(true, child => child.isA("sap.m.ObjectStatus"))
    .map(child => {
      const status = child as unknown as {
        getText: () => string;
        getState: () => string;
        getIcon: () => string;
      };
      return `${status.getText()}|${status.getState()}|${status.getIcon() ? "icon" : "none"}`;
    })
    .sort();

/**
 * Reads the rows a table renders.
 * @param table the mdc table inside the macro
 * @returns the rendered rows
 */
const readRows = (table: MdcTable): ListItemBase[] =>
  (
    (table as Control).getAggregation("_content") as
      | { getItems: () => ListItemBase[] }
      | null
  )?.getItems() ?? [];

/**
 * Reads the list binding behind a table's rows.
 * @param table the mdc table inside the macro
 * @returns the binding, or undefined before the table binds
 */
const readRowBinding = (table: MdcTable): ODataListBinding | undefined =>
  (
    table as unknown as { getRowBinding: () => ODataListBinding | undefined }
  ).getRowBinding();

/**
 * Reads every status the rows of an FE table render, sorted.
 * @param table the mdc table inside the macro
 * @returns the sorted descriptors
 */
const readRowStatusCells = (table: MdcTable): string[] =>
  readRows(table).flatMap(readStatusCells).sort();

/**
 * Reads the texts every row of an FE table renders, row by row.
 * @param table the mdc table inside the macro
 * @returns one list of cell texts per rendered row
 */
const readRowTexts = (table: MdcTable): string[][] =>
  readRows(table).map(row =>
    row
      .findAggregatedObjects(true, child => readText(child) !== undefined)
      .map(child => readText(child) as string),
  );

/**
 * Reads the display texts a macros:Field or macros:Form renders, in order.
 * @param control the macro
 * @returns the texts of its display controls
 */
const readDisplayTexts = (control: ManagedObject): string[] =>
  control
    .findAggregatedObjects(true, child => child.getId().endsWith("-display"))
    .map(child => readText(child) ?? "");

/**
 * Reads the message box open over the page, if any.
 * @returns the box, or undefined
 */
const findMessageBox = (): Dialog | undefined =>
  (InstanceManager.getOpenDialogs() as Dialog[]).find(
    dialog => dialog.getType() === "Message",
  );

/**
 * Reads the texts of every toast on screen.
 * @returns the toasts' texts
 */
const readToasts = (): string[] =>
  Array.from(document.querySelectorAll(".sapMMessageToast")).map(
    toast => toast.textContent ?? "",
  );

/**
 * Counts the batch requests the page has sent since it loaded.
 * @returns the count
 */
const countBatches = (): number =>
  performance
    .getEntriesByType("resource")
    .filter(entry => entry.name.includes("$batch")).length;

/**
 * Builds a store read that re-runs each time the last one lands, so a poll
 * sees a write that lands after it started.
 * @param path the entity set read
 * @param filters what the rows must match
 * @param sorters the order they are read in
 * @returns a reader handing back the latest rows, undefined before the first lands
 */
const buildStoreRead = (
  path: string,
  filters: Filter[],
  sorters: Sorter[] = [],
): ((control: UI5Element) => Context[] | undefined) => {
  const state: { rows?: Context[]; pending?: boolean } = {};
  return control => {
    if (!state.pending) {
      state.pending = true;
      void (control.getModel() as ODataModel)
        .bindList(path, undefined, sorters, filters)
        .requestContexts()
        .then(rows => {
          state.rows = rows;
          state.pending = false;
        });
    }
    return state.rows;
  };
};

/**
 * Waits for a table macro of the view, then runs next on the mdc table FE
 * built inside it.
 * @param opa the running page object
 * @param table the table expected
 * @param next what to do with the mdc table
 * @param matcher a condition the mdc table must meet first
 */
const findTable = (
  opa: Opa5,
  table: TableExpectation,
  next: (inner: MdcTable) => void,
  matcher: (inner: MdcTable) => boolean = () => true,
): void => {
  const readInner = (control: UI5Element): MdcTable =>
    (control as Control).getAggregation("content") as MdcTable;
  opa.waitFor(
    buildControlWait(
      {
        id: table.id,
        viewName: PAGE.VIEW_NAME,
        matchers: [
          (control: UI5Element) =>
            !!readInner(control) && matcher(readInner(control)),
        ],
        errorMessage: `The "${table.id}" table never rendered as expected`,
      },
      control => next(readInner(control)),
    ),
  );
};

/**
 * Waits until a control of the view meets a condition, then asserts it does.
 * @param opa the running page object
 * @param id the control's id in the view
 * @param holds the condition
 * @param message what the condition states
 */
const checkViewControl = (
  opa: Opa5,
  id: string,
  holds: (control: UI5Element) => boolean,
  message: string,
): void => {
  opa.waitFor(
    buildControlWait(
      {
        id,
        viewName: PAGE.VIEW_NAME,
        visible: false,
        matchers: [holds],
        errorMessage: `Never true: ${message}`,
      },
      control => {
        Opa5.assert.ok(holds(control), message);
      },
    ),
  );
};

/**
 * Waits until a check over the whole page holds, then asserts it does.
 * @param opa the running page object
 * @param holds the check
 * @param message what the check states
 */
const checkPage = (opa: Opa5, holds: () => boolean, message: string): void => {
  const wait = buildControlsWait({ errorMessage: `Never true: ${message}` }, () => {
    Opa5.assert.ok(holds(), message);
  });
  wait.check = holds;
  opa.waitFor(wait);
};

/**
 * Presses a control of the view, a page button or one inside a page dialog.
 * @param opa the running page object
 * @param id the control's id in the view or its fragment
 */
const pressViewControl = (opa: Opa5, id: string): void => {
  opa.waitFor({
    id,
    viewName: PAGE.VIEW_NAME,
    actions: new Press(),
    errorMessage: `"${id}" could not be pressed`,
  });
};

/**
 * Types into a control of the view, replacing what it held.
 * @param opa the running page object
 * @param id the control's id in the view or its fragment
 * @param text what is typed
 */
const writeViewControl = (opa: Opa5, id: string, text: string): void => {
  opa.waitFor({
    id,
    viewName: PAGE.VIEW_NAME,
    actions: new EnterText({ text, clearTextFirst: true }),
    errorMessage: `"${id}" never took the text`,
  });
};

/**
 * Waits until one of the page's own dialogs reads open or closed. A closed
 * dialog keeps its instance, so it is found but no longer rendered.
 * @param opa the running page object
 * @param id the dialog's id in its fragment
 * @param open whether the dialog must be open
 */
const checkCustomDialog = (opa: Opa5, id: string, open: boolean): void => {
  const state = open ? "open" : "closed";
  opa.waitFor(
    buildControlWait(
      {
        id,
        viewName: PAGE.VIEW_NAME,
        visible: open,
        matchers: [(control: UI5Element) => (control as Dialog).isOpen() === open],
        errorMessage: `"${id}" never read ${state}`,
      },
      () => {
        Opa5.assert.ok(true, `"${id}" is ${state}`);
      },
    ),
  );
};

/**
 * Builds the matchers for one control of a planning row: the row's model path
 * and the id its template gives the control.
 * @param index the row's index
 * @param idPart the template id of the control inside the row
 * @returns the matchers
 */
const buildRowMatchers = (index: number, idPart: string): Matcher[] => [
  // BindingPath builds a matcher function at runtime; its typing omits that.
  new BindingPath({
    modelName: DIALOGS.PLANNING_MODEL,
    path: `/rows/${index}`,
  }) as unknown as Matcher,
  ((control: UI5Element) => control.getId().includes(idPart)) as unknown as Matcher,
];

/**
 * Runs an action on one control of a planning row.
 * @param opa the running page object
 * @param index the row's index
 * @param idPart the template id of the control inside the row
 * @param action what to do to the control
 * @param controlType the control's class
 */
const actOnRowControl = (
  opa: Opa5,
  index: number,
  idPart: string,
  action: Action,
  controlType: string,
): void => {
  opa.waitFor({
    controlType,
    searchOpenDialogs: true,
    matchers: buildRowMatchers(index, idPart),
    actions: action,
    errorMessage: `Row ${index}'s "${idPart}" could not be reached`,
  });
};

/**
 * Waits until one control of a planning row meets a condition, then asserts it.
 * @param opa the running page object
 * @param index the row's index
 * @param idPart the template id of the control inside the row
 * @param holds the condition
 * @param message what the condition states
 */
const checkRowControl = (
  opa: Opa5,
  index: number,
  idPart: string,
  holds: (control: UI5Element) => boolean,
  message: string,
): void => {
  opa.waitFor(
    buildControlsWait(
      {
        searchOpenDialogs: true,
        matchers: [...buildRowMatchers(index, idPart), holds as unknown as Matcher],
        errorMessage: `Never true: ${message}`,
      },
      controls => {
        Opa5.assert.ok(holds(controls[0]), message);
      },
    ),
  );
};

/**
 * Picks a type in one planning row's type picker, by its code.
 * @param opa the running page object
 * @param index the row's index
 * @param type the type's code
 */
const pickRowType = (opa: Opa5, index: number, type: string): void => {
  opa.waitFor(
    buildControlsWait(
      {
        controlType: "sap.m.Select",
        searchOpenDialogs: true,
        matchers: buildRowMatchers(index, DIALOGS.TYPE_SELECT_ID),
        actions: new Press(),
        errorMessage: `Row ${index}'s type picker could not be opened`,
      },
      selects => {
        opa.waitFor({
          controlType: "sap.ui.core.Item",
          searchOpenDialogs: true,
          // Both build matcher functions at runtime; their typing omits that.
          matchers: [
            new Ancestor(selects[0]) as unknown as Matcher,
            new Properties({ key: type }) as unknown as Matcher,
          ],
          actions: new Press(),
          errorMessage: `The type "${type}" could not be picked on row ${index}`,
        });
      },
    ),
  );
};

/**
 * Clicks one planning row's Ships UI box until the row holds the given value.
 * An unset box takes a click to tick and another to clear.
 * @param opa the running page object
 * @param index the row's index
 * @param shipsUi the value the row must end on
 */
const setRowShipsUi = (opa: Opa5, index: number, shipsUi: boolean): void => {
  opa.waitFor(
    buildControlsWait(
      {
        controlType: "sap.m.CheckBox",
        searchOpenDialogs: true,
        matchers: buildRowMatchers(index, DIALOGS.SHIPS_UI_ID),
        errorMessage: `Row ${index}'s Ships UI box could not be reached`,
      },
      boxes => {
        const held = boxes[0]
          .getBindingContext(DIALOGS.PLANNING_MODEL)
          ?.getProperty("shipsUi") as boolean | null;
        const clicks = held === shipsUi ? 0 : held === null && !shipsUi ? 2 : 1;
        for (let click = 0; click < clicks; click++) {
          actOnRowControl(opa, index, DIALOGS.SHIPS_UI_ID, new Press(), "sap.m.CheckBox");
        }
      },
    ),
  );
};

/**
 * Finds a parameter field of the open action dialog, then runs next on it.
 * @param opa the running page object
 * @param field the parameter's name
 * @param holds a condition the field must meet first
 * @param next what to do with the field
 */
const findParameter = (
  opa: Opa5,
  field: string,
  holds: (control: MdcField) => boolean,
  next: (control: MdcField) => void,
): void => {
  opa.waitFor(
    buildControlWait(
      {
        id: `APD_::${field}`,
        searchOpenDialogs: true,
        matchers: [(control: UI5Element) => holds(control as MdcField)],
        errorMessage: `The dialog's "${field}" field never read as expected`,
      },
      control => next(control as MdcField),
    ),
  );
};

/**
 * Reads the value list rows of one dialog parameter.
 * @param action the action's qualified name
 * @param field the parameter's name
 * @returns a matcher for the rows of that list
 */
const isValueListRow =
  (action: string, field: string) =>
  (control: UI5Element): boolean =>
    !!control.getBindingContext() &&
    (control.getParent()?.getId() ?? "").includes(
      `${action}::${field}::FieldValueHelp`,
    );

/**
 * Reads whether an FE action dialog is open.
 * @param action the action's qualified name
 * @returns true while it is open
 */
const isActionDialogOpen = (action: string): boolean =>
  !!(
    UI5Element.getElementById(`fe::APD_::${action}`) as
      | { isOpen: () => boolean }
      | undefined
  )?.isOpen();

Opa5.createPageObjects({
  onTheProjectViewPage: {
    actions: {
      saveViewContext(this: Opa5): void {
        this.waitFor(
          buildControlWait(
            {
              id: PAGE.LAYOUT_ID,
              viewName: PAGE.VIEW_NAME,
              matchers: [(control: UI5Element) => !!control.getBindingContext()],
              errorMessage: "The page never bound",
            },
            control => {
              kept.context = control.getBindingContext();
            },
          ),
        );
      },
      countRequests(this: Opa5): void {
        this.waitFor(
          buildControlsWait({ errorMessage: "The requests could not be counted" }, () => {
            kept.batches = countBatches();
          }),
        );
      },
      selectTableRow(this: Opa5, table: TableExpectation, text: string): void {
        findTable(this, table, inner => {
          this.waitFor({
            controlType: "sap.m.ColumnListItem",
            viewName: PAGE.VIEW_NAME,
            matchers: [
              (row: UI5Element) =>
                readRows(inner).includes(row as ListItemBase) &&
                row
                  .findAggregatedObjects(true, child => readText(child) === text)
                  .length > 0,
            ],
            actions: new Press(),
            errorMessage: `No "${table.id}" row showing "${text}" could be pressed`,
          });
        });
      },
      openActionDialog(this: Opa5, buttonId: string, action: string): void {
        pressViewControl(this, buttonId);
        this.waitFor({
          id: `fe::APD_::${action}`,
          searchOpenDialogs: true,
          errorMessage: `The ${action} dialog never opened`,
        });
      },
      confirmActionDialog(this: Opa5, action: string): void {
        this.waitFor({
          id: `fe::APD_::${action}::Action::Ok`,
          searchOpenDialogs: true,
          actions: new Press(),
          errorMessage: `The ${action} dialog's OK could not be pressed`,
        });
      },
      cancelActionDialog(this: Opa5, action: string): void {
        this.waitFor({
          id: `fe::APD_::${action}::Action::Cancel`,
          searchOpenDialogs: true,
          actions: new Press(),
          errorMessage: `The ${action} dialog's Cancel could not be pressed`,
        });
      },
      closeMessageDialog(this: Opa5): void {
        this.waitFor(
          buildControlsWait(
            {
              controlType: "sap.m.Dialog",
              searchOpenDialogs: true,
              matchers: [() => !!findMessageBox()],
              errorMessage: "No message box followed the write",
            },
            () => {
              this.waitFor({
                controlType: "sap.m.Button",
                searchOpenDialogs: true,
                matchers: new Ancestor(findMessageBox() as Dialog) as unknown as Matcher,
                actions: new Press(),
                errorMessage: "The message box could not be closed",
              });
            },
          ),
        );
      },
      openValueList(this: Opa5, field: string): void {
        this.waitFor({
          id: `APD_::${field}-inner-vhi`,
          searchOpenDialogs: true,
          actions: new Press(),
          errorMessage: `The "${field}" value list could not be opened`,
        });
      },
      selectValue(this: Opa5, action: string, field: string, code: string): void {
        this.waitFor({
          controlType: "sap.m.ColumnListItem",
          searchOpenDialogs: true,
          matchers: [
            isValueListRow(action, field),
            (row: UI5Element) => row.getBindingContext()?.getProperty("code") === code,
          ],
          actions: new Press(),
          errorMessage: `"${code}" could not be picked for "${field}"`,
        });
      },
      writeParameter(this: Opa5, field: string, text: string): void {
        this.waitFor({
          id: `APD_::${field}-inner`,
          searchOpenDialogs: true,
          actions: new EnterText({ text, clearTextFirst: true }),
          errorMessage: `The dialog's "${field}" field never took the text`,
        });
      },
      openPlanningDialog(this: Opa5, buttonId: string): void {
        pressViewControl(this, buttonId);
        checkCustomDialog(this, DIALOGS.PLANNING_ID, true);
      },
      addStoryRow(this: Opa5): void {
        pressViewControl(this, DIALOGS.ADD_ROW_ID);
      },
      writeSprint(this: Opa5, name: string, branch: string): void {
        writeViewControl(this, DIALOGS.NAME_ID, name);
        writeViewControl(this, DIALOGS.BRANCH_ID, branch);
      },
      writeStoryId(this: Opa5, index: number, storyId: string): void {
        actOnRowControl(
          this,
          index,
          DIALOGS.STORY_ID_INPUT_ID,
          new EnterText({ text: storyId, clearTextFirst: true }),
          "sap.m.Input",
        );
      },
      clearStoryId(this: Opa5, index: number): void {
        actOnRowControl(
          this,
          index,
          DIALOGS.STORY_ID_INPUT_ID,
          new EnterText({ text: "", clearTextFirst: true }),
          "sap.m.Input",
        );
      },
      writeStoryRow(this: Opa5, index: number, row: PlanningRowFields): void {
        actOnRowControl(
          this,
          index,
          DIALOGS.STORY_ID_INPUT_ID,
          new EnterText({ text: row.storyId, clearTextFirst: true }),
          "sap.m.Input",
        );
        pickRowType(this, index, row.fricewType);
        actOnRowControl(
          this,
          index,
          DIALOGS.DESCRIPTION_ID,
          new EnterText({ text: row.description, clearTextFirst: true }),
          "sap.m.TextArea",
        );
        if (row.shipsUi !== null) setRowShipsUi(this, index, row.shipsUi);
      },
      moveStoryRow(this: Opa5, fromIndex: number, toIndex: number): void {
        actOnRowControl(this, fromIndex, DIALOGS.ROW_ITEM_ID, new Drag(), "sap.m.ColumnListItem");
        actOnRowControl(this, toIndex, DIALOGS.ROW_ITEM_ID, new Drop(), "sap.m.ColumnListItem");
      },
      submitPlanning(this: Opa5): void {
        pressViewControl(this, DIALOGS.SAVE_ID);
      },
      cancelPlanning(this: Opa5): void {
        pressViewControl(this, DIALOGS.CANCEL_ID);
      },
      openCompletionDialog(this: Opa5): void {
        pressViewControl(this, DIALOGS.COMPLETE_BUTTON_ID);
        checkCustomDialog(this, DIALOGS.COMPLETION_ID, true);
      },
      writeCompletion(this: Opa5, mergeCommit: string, tag: string): void {
        writeViewControl(this, DIALOGS.MERGE_COMMIT_ID, mergeCommit);
        writeViewControl(this, DIALOGS.TAG_ID, tag);
      },
      confirmCompletion(this: Opa5): void {
        pressViewControl(this, DIALOGS.CONFIRM_ID);
      },
      cancelCompletion(this: Opa5): void {
        pressViewControl(this, DIALOGS.CANCEL_COMPLETION_ID);
      },
    },
    assertions: {
      checkWorkspaceTitle(this: Opa5, name: string): void {
        checkViewControl(
          this,
          PAGE.TITLE_ID,
          control => (control as Title).getText() === name,
          `The page is bound to "${name}"`,
        );
      },
      checkReadSucceeded(this: Opa5): void {
        checkViewControl(
          this,
          PAGE.READ_FAILED_STRIP_ID,
          control => !(control as Control).getVisible(),
          "The read failure strip stays hidden",
        );
      },
      checkNextActionTier(this: Opa5, tier: string): void {
        checkViewControl(
          this,
          PAGE.NEXT_ACTION_HEADER_ID,
          control => (control as CardHeader).getStatusText() === tier,
          `The next action reads its tier as "${tier}"`,
        );
      },
      checkGateTile(this: Opa5): void {
        const readTag = (control: UI5Element) =>
          control.findAggregatedObjects(true, child => child.isA("sap.m.GenericTag"))[0] as
            | GenericTag
            | undefined;
        const readLabels = (control: UI5Element): string[] =>
          control
            .findAggregatedObjects(true, child => child.isA("sap.m.Label"))
            .map(child => readText(child) ?? "");
        checkViewControl(
          this,
          GATE.CONTAINER_ID,
          control => (control as Control).getVisible(),
          "The gate shows once a run is recorded",
        );
        checkViewControl(
          this,
          GATE.KPI_TAG_ID,
          control => {
            const tag = readTag(control);
            return (
              tag?.getText() === GATE.UNIT &&
              tag.getValue()?.getNumber() === GATE.FAILED &&
              tag.getStatus() === GATE.STATUS
            );
          },
          `The gate tag reads ${GATE.FAILED} ${GATE.UNIT} as ${GATE.STATUS}`,
        );
        checkViewControl(
          this,
          GATE.FORM_ID,
          control => {
            const texts = readDisplayTexts(control);
            return (
              JSON.stringify(texts.slice(0, GATE.VALUES.length)) === JSON.stringify(GATE.VALUES) &&
              texts.length === GATE.LABELS.length &&
              (texts[GATE.VALUES.length] ?? "").startsWith(GATE.EXECUTED_DATE)
            );
          },
          `The gate form states ${GATE.VALUES.join(", ")} and the run's date`,
        );
        checkViewControl(
          this,
          GATE.FORM_ID,
          control => JSON.stringify(readLabels(control)) === JSON.stringify(GATE.LABELS),
          "The gate form states its declared fields in order",
        );
        checkViewControl(
          this,
          GATE.EMPTY_STATE_ID,
          control => !(control as Control).getVisible(),
          "The no-run text is gone",
        );
      },
      checkTableContract(this: Opa5, table: TableExpectation): void {
        findTable(this, table, inner => {
          Opa5.assert.deepEqual(
            inner.getColumns().map(column => column.getHeader()),
            table.columns,
            `"${table.id}" shows its declared columns in order`,
          );
          Opa5.assert.deepEqual(
            inner.getP13nMode(),
            ["Column", "Sort", "Filter"],
            `"${table.id}" keeps column, sort and filter personalization`,
          );
          Opa5.assert.deepEqual(
            inner
              .getActions()
              .filter(action => {
                const inside = (
                  action as unknown as { getAction: () => Control | null }
                ).getAction();
                return (action as Control).getVisible() && !!inside?.getVisible();
              })
              .map(action => action.getId()),
            [],
            `"${table.id}" offers no create, delete or search action`,
          );
          Opa5.assert.strictEqual(
            !!inner.getVariant(),
            false,
            `"${table.id}" carries no variant management`,
          );
        });
      },
      checkTableRowCount(this: Opa5, table: TableExpectation, count: number): void {
        const readCount = (inner: MdcTable): number | undefined =>
          readRowBinding(inner)?.getLength();
        findTable(
          this,
          table,
          inner => {
            Opa5.assert.strictEqual(
              readCount(inner),
              count,
              `"${table.id}" holds ${count} row(s)`,
            );
          },
          inner => readCount(inner) === count,
        );
      },
      checkTableShowsText(this: Opa5, table: TableExpectation, text: string): void {
        const showsText = (inner: MdcTable): boolean =>
          readRowTexts(inner).some(row => row.includes(text));
        findTable(
          this,
          table,
          inner => {
            Opa5.assert.ok(showsText(inner), `"${table.id}" shows "${text}"`);
          },
          showsText,
        );
      },
      checkStoriesInOrder(
        this: Opa5,
        stories: readonly string[],
        sprint: string,
      ): void {
        const readStories = (inner: MdcTable): string[] =>
          readRowTexts(inner)
            .filter(row => row.includes(sprint))
            .map(row => row.find(text => stories.includes(text)) ?? "")
            .filter(text => text !== "");
        const holdsOrder = (inner: MdcTable): boolean =>
          JSON.stringify(readStories(inner)) === JSON.stringify(stories);
        findTable(
          this,
          TABLES.STORIES,
          inner => {
            Opa5.assert.deepEqual(
              readStories(inner),
              stories,
              `The stories list ${stories.join(", ")} under ${sprint}, in that order`,
            );
          },
          holdsOrder,
        );
      },
      checkStatusCells(
        this: Opa5,
        table: TableExpectation,
        cells: readonly string[],
      ): void {
        const holdsCells = (inner: MdcTable): boolean =>
          JSON.stringify(readRowStatusCells(inner)) === JSON.stringify(cells);
        findTable(
          this,
          table,
          inner => {
            Opa5.assert.deepEqual(
              readRowStatusCells(inner),
              cells,
              `"${table.id}" colours its statuses from their criticality`,
            );
          },
          holdsCells,
        );
      },
      checkFieldStatus(this: Opa5, id: string, cells: readonly string[]): void {
        checkViewControl(
          this,
          id,
          control => JSON.stringify(readStatusCells(control)) === JSON.stringify(cells),
          `"${id}" renders ${cells.join(", ")}`,
        );
      },
      checkChainBoundToStory(this: Opa5): void {
        const readPath = (inner: MdcTable): string =>
          readRowBinding(inner)?.getResolvedPath() ?? "";
        findTable(
          this,
          TABLES.TASKS,
          inner => {
            Opa5.assert.ok(
              readPath(inner).startsWith(CHAIN.TASKS_PATH_PREFIX),
              `The stages read under the story, at ${readPath(inner)}`,
            );
          },
          inner => readPath(inner) !== "",
        );
        findTable(
          this,
          TABLES.SUBTASKS,
          inner => {
            Opa5.assert.ok(
              readPath(inner).startsWith(CHAIN.SUBTASKS_PATH_PREFIX),
              `The steps read under the build stage, at ${readPath(inner)}`,
            );
          },
          inner => readPath(inner) !== "",
        );
      },
      checkNoMessages(this: Opa5): void {
        const errors = (): string[] =>
          (
            Messaging.getMessageModel().getData() as {
              type: string;
              message: string;
            }[]
          )
            .filter(message => message.type === "Error")
            .map(message => message.message);
        checkPage(this, () => errors().length === 0, "No read on the page failed");
      },
      checkChainHeader(
        this: Opa5,
        values: readonly (string | null)[],
        labels: readonly string[],
      ): void {
        const readLabels = (control: UI5Element): string[] =>
          control
            .findAggregatedObjects(true, child => child.isA("sap.m.Label"))
            .map(child => readText(child) ?? "");
        const holdsValues = (control: UI5Element): boolean => {
          const texts = readDisplayTexts(control);
          return (
            texts.length === values.length &&
            values.every((value, index) => value === null || texts[index] === value)
          );
        };
        checkViewControl(
          this,
          CHAIN.HEADER_FORM_ID,
          holdsValues,
          `The chain header states ${values.filter(value => value !== null).join(", ")}`,
        );
        checkViewControl(
          this,
          CHAIN.HEADER_FORM_ID,
          control => JSON.stringify(readLabels(control)) === JSON.stringify(labels),
          "The chain header states its facts and no derived status",
        );
      },
      checkChainNeverRecorded(this: Opa5, recorded: boolean): void {
        checkViewControl(
          this,
          CHAIN.NEVER_RECORDED_STRIP_ID,
          control => (control as MessageStrip).getVisible() === !recorded,
          recorded
            ? "The never-recorded strip stays hidden over a recorded chain"
            : "The never-recorded strip shows for a story with no stage",
        );
      },
      checkSubtasksShown(this: Opa5, shown: boolean): void {
        checkViewControl(
          this,
          CHAIN.BUILD_TASK_CONTAINER_ID,
          control => (control as Control).getVisible() === shown,
          shown ? "The workflow steps show" : "No workflow step table shows",
        );
      },
      checkStoryInRoute(this: Opa5, storyRef: string): void {
        checkPage(
          this,
          () =>
            decodeURIComponent(HashChanger.getInstance().getHash()).includes(
              `${PAGE.STORY_HASH_PREFIX}${storyRef}`,
            ),
          `The route names ${storyRef}`,
        );
      },
      checkDialogOpen(this: Opa5, action: string): void {
        checkPage(this, () => isActionDialogOpen(action), `The ${action} dialog stays open`);
      },
      checkDialogClosed(this: Opa5, action: string): void {
        checkPage(this, () => !isActionDialogOpen(action), `The ${action} dialog closed`);
      },
      checkNoActionDialogs(this: Opa5, actions: readonly string[]): void {
        checkPage(
          this,
          () => actions.every(action => !UI5Element.getElementById(`fe::APD_::${action}`)),
          `FE generated no dialog for ${actions.join(", ")}`,
        );
      },
      checkParameterValue(this: Opa5, field: string, value: string | null): void {
        findParameter(
          this,
          field,
          control => control.getValue() === value,
          control => {
            Opa5.assert.strictEqual(
              control.getValue(),
              value,
              `The dialog opens "${field}" on ${String(value)}`,
            );
          },
        );
      },
      checkParametersBlocked(
        this: Opa5,
        blocked: readonly string[],
        free: readonly string[],
      ): void {
        for (const field of blocked) {
          findParameter(
            this,
            field,
            control => control.getValueState() === "Error",
            control => {
              Opa5.assert.ok(
                control.getValueStateText().startsWith(ACTION_DIALOG.MANDATORY_MESSAGE),
                `OK is blocked on the empty "${field}"`,
              );
            },
          );
        }
        for (const field of free) {
          findParameter(
            this,
            field,
            () => true,
            control => {
              Opa5.assert.strictEqual(
                control.getValueState(),
                "None",
                `"${field}" does not block OK`,
              );
            },
          );
        }
      },
      checkValueList(
        this: Opa5,
        action: string,
        field: string,
        names: readonly string[],
      ): void {
        this.waitFor(
          buildControlsWait(
            {
              controlType: "sap.m.ColumnListItem",
              searchOpenDialogs: true,
              matchers: [isValueListRow(action, field)],
              errorMessage: `The "${field}" value list never opened`,
            },
            rows => {
              Opa5.assert.deepEqual(
                rows
                  .map(row => row.getBindingContext()?.getProperty("name") as string)
                  .sort(),
                names,
                `The "${field}" list offers exactly ${names.join(", ")}`,
              );
            },
          ),
        );
      },
      checkFocusSaved(this: Opa5, text: string): void {
        checkViewControl(
          this,
          FOCUS.DISPLAY_ID,
          control => readDisplayTexts(control).includes(text),
          `Current Focus shows "${text}"`,
        );
        checkViewControl(
          this,
          FOCUS.CHANGED_AT_ID,
          control => readDisplayTexts(control).some(date => date !== ""),
          "Current Focus shows its change date",
        );
        checkViewControl(
          this,
          FOCUS.EMPTY_STATE_ID,
          control => !(control as Control).getVisible(),
          "The no-focus text is gone",
        );
      },
      checkPageKept(this: Opa5): void {
        checkViewControl(
          this,
          PAGE.LAYOUT_ID,
          control => !!kept.context && control.getBindingContext() === kept.context,
          "The page kept its binding: nothing was reloaded",
        );
      },
      checkSprintName(this: Opa5, name: string): void {
        checkViewControl(
          this,
          PAGE.SPRINT_NAME_ID,
          control => (readText(control) ?? "") === name,
          `The header names the sprint "${name}"`,
        );
      },
      checkNoPageNotice(this: Opa5): void {
        const isPageNotice = (control: UI5Element): boolean => {
          const strip = control as MessageStrip;
          return (
            strip.getVisible() &&
            strip.getType() === "Warning" &&
            !strip.getId().includes(DIALOGS.NOTICE_ID)
          );
        };
        this.waitFor(
          buildControlsWait(
            {
              controlType: "sap.m.MessageStrip",
              viewName: PAGE.VIEW_NAME,
              visible: false,
              errorMessage: "The page rendered no message strip at all",
            },
            strips => {
              Opa5.assert.deepEqual(
                strips.filter(isPageNotice).map(strip => strip.getId()),
                [],
                "The page itself shows no open-work notice",
              );
              Opa5.assert.notOk(
                strips.some(strip => strip.getId().endsWith(DIALOGS.RETIRED_PAGE_STRIP_ID)),
                "The retired page strip is gone",
              );
            },
          ),
        );
      },
      checkPlanningDialog(
        this: Opa5,
        mode: string,
        name: string,
        branch: string,
      ): void {
        checkViewControl(
          this,
          DIALOGS.MODE_ID,
          control => (control as SegmentedButton).getSelectedKey() === mode,
          `The dialog opens in ${mode} mode`,
        );
        checkViewControl(
          this,
          DIALOGS.NAME_ID,
          control => (control as Input).getValue() === name,
          `The dialog proposes the name "${name}"`,
        );
        checkViewControl(
          this,
          DIALOGS.BRANCH_ID,
          control => (control as Input).getValue() === branch,
          `The dialog proposes the branch "${branch}"`,
        );
      },
      checkPlanningRows(this: Opa5, count: number): void {
        checkViewControl(
          this,
          DIALOGS.ROWS_ID,
          control => (control as Table).getItems().length === count,
          `The dialog holds ${count} story row(s)`,
        );
      },
      checkPlanningTarget(this: Opa5, mode: string, sprint: string): void {
        checkViewControl(
          this,
          DIALOGS.MODE_ID,
          control => (control as SegmentedButton).getSelectedKey() === mode,
          `The dialog opens in ${mode} mode`,
        );
        checkViewControl(
          this,
          DIALOGS.TARGET_ID,
          control =>
            (control as Select).getVisible() &&
            (control as Select).getSelectedItem()?.getText() === sprint,
          `The target defaults to ${sprint}`,
        );
      },
      checkPlanningNotice(this: Opa5, story: string, sprint: string): void {
        checkViewControl(
          this,
          DIALOGS.NOTICE_ID,
          control => (control as MessageStrip).getVisible(),
          "The dialog shows the open-work notice",
        );
        checkViewControl(
          this,
          DIALOGS.NOTICE_LIST_ID,
          control =>
            (control as List)
              .getItems()
              .some(
                item =>
                  (item as StandardListItem).getTitle() === story &&
                  (item as StandardListItem).getDescription() === sprint,
              ),
          `The notice lists ${story} on ${sprint}`,
        );
      },
      checkPlanningNoticeHidden(this: Opa5): void {
        checkViewControl(
          this,
          DIALOGS.NOTICE_ID,
          control => !(control as MessageStrip).getVisible(),
          "The dialog hides the open-work notice",
        );
        checkViewControl(
          this,
          DIALOGS.NOTICE_LIST_ID,
          control => !(control as List).getVisible(),
          "The dialog hides the open-work list",
        );
      },
      checkRowRemovalHidden(this: Opa5, index: number): void {
        const hidesRemoval = (control: UI5Element): boolean =>
          (control.getParent() as ColumnListItem)
            .getCells()
            .some(cell => cell.getId().includes(DIALOGS.REMOVE_ROW_ID) && !cell.getVisible());
        checkRowControl(
          this,
          index,
          DIALOGS.SHIPS_UI_ID,
          hidesRemoval,
          `Row ${index} offers no removal`,
        );
      },
      checkShipsUiTicked(this: Opa5, index: number): void {
        checkRowControl(
          this,
          index,
          DIALOGS.SHIPS_UI_ID,
          control => (control as CheckBox).getSelected(),
          `Row ${index}'s Ships UI is ticked by its type`,
        );
      },
      checkShipsUiUnset(this: Opa5, index: number): void {
        checkRowControl(
          this,
          index,
          DIALOGS.SHIPS_UI_ID,
          control =>
            (control as CheckBox).getValueState() === "Warning" &&
            (control as CheckBox).getTooltip_AsString() === DIALOGS.SHIPS_UI_UNSET,
          `Row ${index}'s unanswered Ships UI carries a Warning state and names the choice`,
        );
      },
      checkStoryIdTaken(this: Opa5, index: number): void {
        checkRowControl(
          this,
          index,
          DIALOGS.STORY_ID_INPUT_ID,
          control =>
            (control as Input).getValueState() === "Error" &&
            (control as Input).getValueStateText() === DIALOGS.STORY_ID_TAKEN,
          `Row ${index}'s story ID reads as taken`,
        );
      },
      checkPlanningRefused(this: Opa5, texts: readonly string[]): void {
        checkViewControl(
          this,
          DIALOGS.REFUSAL_ID,
          control =>
            (control as MessageStrip).getVisible() &&
            texts.every(text => (control as MessageStrip).getText().includes(text)),
          `The dialog names ${texts.join(", ")} inline`,
        );
      },
      checkPlanningOpen(this: Opa5, open: boolean): void {
        checkCustomDialog(this, DIALOGS.PLANNING_ID, open);
      },
      checkCompletionOpen(this: Opa5, open: boolean): void {
        checkCustomDialog(this, DIALOGS.COMPLETION_ID, open);
      },
      checkMergeCommitRefused(this: Opa5, text: string): void {
        checkViewControl(
          this,
          DIALOGS.MERGE_COMMIT_ID,
          control =>
            (control as Input).getValueState() === "Error" &&
            (control as Input).getValueStateText().includes(text),
          `The merge commit input carries the refusal "${text}"`,
        );
        checkViewControl(
          this,
          DIALOGS.TAG_ID,
          control => (control as Input).getValueState() === "None",
          "The tag input is not marked",
        );
        checkViewControl(
          this,
          DIALOGS.COMPLETION_REFUSAL_ID,
          control => !(control as MessageStrip).getVisible(),
          "The refusal is not repeated in the dialog's strip",
        );
      },
      checkCompletionWarning(this: Opa5, stories: readonly string[]): void {
        checkViewControl(
          this,
          DIALOGS.INCOMPLETE_STRIP_ID,
          control =>
            (control as MessageStrip).getVisible() &&
            (control as MessageStrip).getType() === "Warning" &&
            stories.every(story => (control as MessageStrip).getText().includes(story)),
          `The completion dialog warns of ${stories.join(", ")}`,
        );
      },
      checkCompletionWarningOmits(this: Opa5, story: string): void {
        checkViewControl(
          this,
          DIALOGS.INCOMPLETE_STRIP_ID,
          control => !(control as MessageStrip).getText().includes(story),
          `The completion dialog no longer warns of ${story}`,
        );
      },
      checkNoRequestSent(this: Opa5): void {
        checkPage(
          this,
          () => kept.batches !== undefined && countBatches() === kept.batches,
          "Nothing was sent",
        );
      },
      checkNoMessageBox(this: Opa5): void {
        checkPage(this, () => !findMessageBox(), "No message box opened");
      },
      checkWarningBox(this: Opa5, texts: readonly string[]): void {
        const readsWarning = (): boolean => {
          const box = findMessageBox();
          const shown = (box?.findAggregatedObjects(true) ?? [])
            .map(child => readText(child) ?? "")
            .join(" ");
          return box?.getTitle() === DIALOGS.WARNING_TITLE && texts.every(text => shown.includes(text));
        };
        checkPage(this, readsWarning, `A Warning box names ${texts.join(", ")}`);
      },
      checkToast(this: Opa5, text: string): void {
        checkPage(
          this,
          () => readToasts().some(toast => toast.includes(text)),
          `A toast reads "${text}"`,
        );
      },
      checkMessageNotKept(this: Opa5, text: string): void {
        const isHeld = (): boolean =>
          (Messaging.getMessageModel().getData() as { message: string }[]).some(message =>
            message.message.includes(text),
          );
        checkPage(this, () => !isHeld(), `No message reading "${text}" is kept`);
      },
      checkActivityCount(this: Opa5, kind: string, count: number): void {
        const read = buildStoreRead(PAGE.ACTIVITIES_PATH, [
          new Filter("kind_code", FilterOperator.EQ, kind),
        ]);
        checkViewControl(
          this,
          PAGE.LAYOUT_ID,
          control => read(control)?.length === count,
          `The store holds exactly ${count} ${kind} activity`,
        );
      },
      checkStoriesStored(
        this: Opa5,
        sprint: string,
        stories: readonly StoredStory[],
      ): void {
        const read = buildStoreRead(
          PAGE.MILESTONES_PATH,
          [new Filter("initiative/name", FilterOperator.EQ, sprint)],
          [new Sorter("position")],
        );
        const readStored = (control: UI5Element): string =>
          JSON.stringify(
            (read(control) ?? []).map(row => ({
              storyId: row.getProperty("storyId") as string,
              position: row.getProperty("position") as number,
            })),
          );
        checkViewControl(
          this,
          PAGE.LAYOUT_ID,
          control => readStored(control) === JSON.stringify(stories),
          `${sprint} stores ${stories.map(story => `${story.storyId}@${story.position}`).join(", ")}`,
        );
      },
    },
  },
});
