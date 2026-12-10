// A table is reached by its macro id; its cells carry no id of ours, so they
// are read by control type. An action dialog is found by the action's name.

import type GenericTag from "sap/m/GenericTag";
import type ListItemBase from "sap/m/ListItemBase";
import type MessageStrip from "sap/m/MessageStrip";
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
import type ODataListBinding from "sap/ui/model/odata/v4/ODataListBinding";
import Opa5 from "sap/ui/test/Opa5";
import EnterText from "sap/ui/test/actions/EnterText";
import Press from "sap/ui/test/actions/Press";
import Ancestor from "sap/ui/test/matchers/Ancestor";
import type Matcher from "sap/ui/test/matchers/Matcher";

import {
  ACTION_DIALOG,
  CHAIN,
  FOCUS,
  GATE,
  PAGE,
  TABLES,
} from "../../data/page/constants";
import { buildControlWait, buildControlsWait } from "../../support/opaWaitFor";
import type { StoryFields, TableExpectation } from "../../support/types";

/** The page's binding context when the write tests began, to prove no reload. */
const kept: { context?: Context | null } = {};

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
        this.waitFor({
          id: buttonId,
          viewName: PAGE.VIEW_NAME,
          actions: new Press(),
          errorMessage: `"${buttonId}" could not be pressed`,
        });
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
        const isMessageDialog = (control: UI5Element): boolean =>
          (control as unknown as { getType: () => string }).getType() === "Message";
        this.waitFor(
          buildControlsWait(
            {
              controlType: "sap.m.Dialog",
              searchOpenDialogs: true,
              matchers: [isMessageDialog],
              errorMessage: "No message dialog followed the write",
            },
            dialogs => {
              this.waitFor({
                controlType: "sap.m.Button",
                searchOpenDialogs: true,
                matchers: new Ancestor(dialogs[0]) as unknown as Matcher,
                actions: new Press(),
                errorMessage: "The message dialog could not be closed",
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
      writeStory(this: Opa5, story: StoryFields): void {
        for (const [field, text] of Object.entries(story)) {
          this.waitFor({
            id: `APD_::${field}-inner`,
            searchOpenDialogs: true,
            actions: new EnterText({ text, clearTextFirst: true }),
            errorMessage: `The dialog's "${field}" field never took the text`,
          });
        }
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
        checkPage(
          this,
          () =>
            !!(
              UI5Element.getElementById(`fe::APD_::${action}`) as
                | { isOpen: () => boolean }
                | undefined
            )?.isOpen(),
          `The ${action} dialog stays open`,
        );
      },
      checkDialogClosed(this: Opa5, action: string): void {
        checkPage(
          this,
          () =>
            !(
              UI5Element.getElementById(`fe::APD_::${action}`) as
                | { isOpen: () => boolean }
                | undefined
            )?.isOpen(),
          `The ${action} dialog closed`,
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
          control => readText(control) === name,
          `The header names the sprint ${name}`,
        );
      },
      checkPriorSprintNotice(
        this: Opa5,
        named: readonly string[],
        unnamed: readonly string[],
      ): void {
        const readNotice = (control: UI5Element): string =>
          (control as Control).getVisible() ? (control as MessageStrip).getText() : "";
        checkViewControl(
          this,
          PAGE.PRIOR_SPRINT_STRIP_ID,
          control =>
            named.every(text => readNotice(control).includes(text)) &&
            !unnamed.some(text => readNotice(control).includes(text)),
          `The open-work notice names ${named.join(", ")} and not ${unnamed.join(", ")}`,
        );
      },
    },
  },
});
