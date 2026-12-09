// Plain OPA5 page object for the Project View FPM page, launched as its own
// component. FE generates the tables' inner ids, so a table is found by view,
// type and the header the page declares, never by an FE-internal id.

import type ColumnListItem from "sap/m/ColumnListItem";
import type CustomListItem from "sap/m/CustomListItem";
import type Dialog from "sap/m/Dialog";
import type HBox from "sap/m/HBox";
import type List from "sap/m/List";
import type ObjectAttribute from "sap/m/ObjectAttribute";
import type ObjectStatus from "sap/m/ObjectStatus";
import type Panel from "sap/m/Panel";
import type Select from "sap/m/Select";
import type Table from "sap/m/Table";
import type Text from "sap/m/Text";
import type VBox from "sap/m/VBox";
import type JSONModel from "sap/ui/model/json/JSONModel";
import type MacroTable from "sap/fe/macros/Table";
import type Control from "sap/ui/core/Control";
import type UI5Element from "sap/ui/core/Element";
import type MdcTable from "sap/ui/mdc/Table";
import Filter from "sap/ui/model/Filter";
import FilterOperator from "sap/ui/model/FilterOperator";
import type Context from "sap/ui/model/odata/v4/Context";
import type ODataModel from "sap/ui/model/odata/v4/ODataModel";
import Sorter from "sap/ui/model/Sorter";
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
import PropertyStrictEquals from "sap/ui/test/matchers/PropertyStrictEquals";

import {
  JOURNEY_CHAIN,
  JOURNEY_FOCUS,
  JOURNEY_PAGE,
  JOURNEY_PLANNING,
} from "../../data/constants";
import { buildControlWait, buildControlsWait } from "../../support/opaWaitFor";
import type {
  ChainHeaderFacts,
  ChainSubtaskRow,
  ChainTaskRow,
  JourneyStoryRow,
} from "../../support/types";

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

/**
 * Runs an action on one control of a planning dialog row, found by the row's
 * index in the dialog's model and the id its template gives the control.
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
  const hasId = (control: UI5Element): boolean => control.getId().includes(idPart);
  opa.waitFor({
    controlType,
    searchOpenDialogs: true,
    // BindingPath builds a matcher function at runtime; its typing omits that.
    matchers: [
      new BindingPath({
        modelName: JOURNEY_PLANNING.MODEL,
        path: `/rows/${index}`,
      }) as unknown as Matcher,
      hasId,
    ],
    actions: action,
    errorMessage: `Row ${index}'s "${idPart}" could not be reached`,
  });
};

/**
 * Picks a type in one planning row's type picker, by its code.
 * @param opa the running page object
 * @param index the row's index
 * @param type the type's code
 */
const pickRowType = (opa: Opa5, index: number, type: string): void => {
  const hasId = (control: UI5Element): boolean =>
    control.getId().includes(JOURNEY_PLANNING.TYPE_SELECT_ID);
  opa.waitFor(
    buildControlsWait(
      {
        controlType: "sap.m.Select",
        searchOpenDialogs: true,
        matchers: [
          new BindingPath({
            modelName: JOURNEY_PLANNING.MODEL,
            path: `/rows/${index}`,
          }) as unknown as Matcher,
          hasId,
        ],
        actions: new Press(),
        errorMessage: `Row ${index}'s type picker could not be opened`,
      },
      selects => {
        opa.waitFor({
          controlType: "sap.ui.core.Item",
          searchOpenDialogs: true,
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
  const hasId = (control: UI5Element): boolean =>
    control.getId().includes(JOURNEY_PLANNING.SHIPS_UI_CHECK_BOX_ID);
  opa.waitFor(
    buildControlsWait(
      {
        controlType: "sap.m.CheckBox",
        searchOpenDialogs: true,
        matchers: [
          new BindingPath({
            modelName: JOURNEY_PLANNING.MODEL,
            path: `/rows/${index}`,
          }) as unknown as Matcher,
          hasId,
        ],
        errorMessage: `Row ${index}'s Ships UI box could not be reached`,
      },
      boxes => {
        const held = boxes[0]
          .getBindingContext(JOURNEY_PLANNING.MODEL)
          ?.getProperty("shipsUi") as boolean | null;
        const clicks = held === shipsUi ? 0 : held === null && !shipsUi ? 2 : 1;
        for (let click = 0; click < clicks; click++) {
          actOnRowControl(
            opa,
            index,
            JOURNEY_PLANNING.SHIPS_UI_CHECK_BOX_ID,
            new Press(),
            "sap.m.CheckBox",
          );
        }
      },
    ),
  );
};

/**
 * Reads the story IDs of a sprint's stored stories, in position order, once, into stored.
 * @param control any control bound to the page's OData model
 * @param sprintName the sprint's name
 * @param stored holds the read
 * @param stored.storyIds the IDs, empty until the read lands
 */
const readSprintStoryIds = (
  control: UI5Element,
  sprintName: string,
  stored: { storyIds?: string[] },
): void => {
  stored.storyIds = [];
  void (control.getModel() as ODataModel)
    .bindList(
      JOURNEY_PLANNING.MILESTONES_PATH,
      undefined,
      [new Sorter("position")],
      [new Filter("initiative/name", FilterOperator.EQ, sprintName)],
    )
    .requestContexts()
    .then(rows => {
      stored.storyIds = rows.map(row => row.getProperty("storyId") as string);
    });
};

/**
 * Reads the chain table's stage rows as they render, cell by cell.
 * @param table the chain's stage table
 * @returns one entry per stage row, in row order
 */
const readChainTaskRows = (table: Table): ChainTaskRow[] =>
  table.getItems().map(item => {
    const cells = (item as ColumnListItem).getCells();
    const stage = (cells[1] as VBox).getItems();
    return {
      position: (cells[0] as Text).getText(),
      stage: (stage[0] as Text).getText(),
      described: (stage[1] as Text).getText() !== "",
      kind: (cells[2] as ObjectStatus).getText(),
      status: (cells[3] as ObjectStatus).getText(),
      driver: (cells[4] as Text).getText(),
    };
  });

/**
 * Reads the workflow steps nested in each stage row; a hidden list holds none.
 * @param table the chain's stage table
 * @param driver a driver text no step row may show
 * @returns one list per stage row, in row order
 */
const readChainSubtaskRows = (
  table: Table,
  driver: string,
): ChainSubtaskRow[][] =>
  table.getItems().map(item => {
    const stage = ((item as ColumnListItem).getCells()[1] as VBox).getItems();
    const list = stage[2] as List;
    if (!list.getVisible()) return [];
    return list.getItems().map(step => {
      const parts = ((step as CustomListItem).getContent()[0] as HBox).getItems();
      const named = (parts[1] as VBox).getItems();
      const texts = step
        .findAggregatedObjects(true, control => control.isA("sap.m.Text"))
        .map(control => (control as Text).getText());
      return {
        position: (parts[0] as Text).getText(),
        step: (named[0] as Text).getText(),
        described: (named[2] as Text).getText() !== "",
        status: (named[1] as ObjectStatus).getText(),
        showsDriver: texts.includes(driver),
      };
    });
  });

/**
 * Waits until the table reads as expected before asserting, since it renders
 * after the read lands.
 * @param opa the running page object
 * @param read reads the table into comparable rows
 * @param expected the rows the table must render
 * @param label what is read, for the messages
 */
const checkChainTable = (
  opa: Opa5,
  read: (table: Table) => unknown,
  expected: unknown,
  label: string,
): void => {
  const holdsRows = (control: UI5Element): boolean =>
    JSON.stringify(read(control as Table)) === JSON.stringify(expected);
  opa.waitFor(
    buildControlWait(
      {
        id: JOURNEY_CHAIN.TABLE_ID,
        viewName: JOURNEY_PAGE.VIEW_NAME,
        matchers: [holdsRows],
        errorMessage: `The chain never rendered the expected ${label}`,
      },
      control => {
        Opa5.assert.deepEqual(read(control as Table), expected, `The chain renders its ${label}`);
      },
    ),
  );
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
      closeWarning(this: Opa5): void {
        const isMessageBox = (control: UI5Element): boolean =>
          (control as Dialog).getType() === "Message";
        this.waitFor(
          buildControlsWait(
            {
              controlType: "sap.m.Dialog",
              searchOpenDialogs: true,
              matchers: [isMessageBox],
              errorMessage: "No warning was shown after the save",
            },
            dialogs => {
              this.waitFor({
                controlType: "sap.m.Button",
                searchOpenDialogs: true,
                matchers: new Ancestor(dialogs[0]) as unknown as Matcher,
                actions: new Press(),
                errorMessage: "The warning could not be closed",
              });
            },
          ),
        );
      },
      addStoryRow(this: Opa5): void {
        pressControl(this, JOURNEY_PLANNING.ADD_ROW_BUTTON_ID, "Add row");
      },
      moveStoryRow(this: Opa5, fromIndex: number, toIndex: number): void {
        actOnRowControl(
          this,
          fromIndex,
          JOURNEY_PLANNING.ROW_ITEM_ID,
          new Drag(),
          "sap.m.ColumnListItem",
        );
        actOnRowControl(
          this,
          toIndex,
          JOURNEY_PLANNING.ROW_ITEM_ID,
          new Drop(),
          "sap.m.ColumnListItem",
        );
      },
      openSprintPlanningDialog(this: Opa5): void {
        pressControl(this, JOURNEY_PLANNING.PLAN_SPRINT_BUTTON_ID, "Plan Sprint");
      },
      saveSprintPlanning(this: Opa5): void {
        pressControl(
          this,
          JOURNEY_PLANNING.SAVE_BUTTON_ID,
          "The planning dialog's Submit",
        );
      },
      writeSprintHeader(this: Opa5, name: string, branch: string): void {
        this.waitFor({
          id: JOURNEY_PLANNING.NAME_INPUT_ID,
          viewName: JOURNEY_PAGE.VIEW_NAME,
          actions: new EnterText({ text: name, clearTextFirst: true }),
          errorMessage: "The sprint name field never took the text",
        });
        this.waitFor({
          id: JOURNEY_PLANNING.BRANCH_INPUT_ID,
          viewName: JOURNEY_PAGE.VIEW_NAME,
          actions: new EnterText({ text: branch, clearTextFirst: true }),
          errorMessage: "The sprint branch field never took the text",
        });
      },
      writeStoryRow(this: Opa5, index: number, row: JourneyStoryRow): void {
        actOnRowControl(
          this,
          index,
          JOURNEY_PLANNING.STORY_ID_INPUT_ID,
          new EnterText({ text: row.storyId, clearTextFirst: true }),
          "sap.m.Input",
        );
        pickRowType(this, index, row.fricewType);
        actOnRowControl(
          this,
          index,
          JOURNEY_PLANNING.DESCRIPTION_INPUT_ID,
          new EnterText({ text: row.description, clearTextFirst: true }),
          "sap.m.Input",
        );
        setRowShipsUi(this, index, row.shipsUi);
      },
      saveFocus(this: Opa5): void {
        this.waitFor({
          id: JOURNEY_PAGE.SAVE_FOCUS_BUTTON_ID,
          viewName: JOURNEY_PAGE.VIEW_NAME,
          actions: new Press(),
          errorMessage: "Save Focus could not be pressed",
        });
      },
      selectChainStory(this: Opa5, storyRef: string): void {
        this.waitFor(
          buildControlWait(
            {
              id: JOURNEY_CHAIN.SELECT_ID,
              viewName: JOURNEY_PAGE.VIEW_NAME,
              actions: new Press(),
              errorMessage: "The chain's story picker could not be opened",
            },
            select => {
              this.waitFor({
                controlType: "sap.ui.core.Item",
                searchOpenDialogs: true,
                // Both are matchers at runtime; their typing omits that.
                matchers: [
                  new Ancestor(select) as unknown as Matcher,
                  new Properties({ key: storyRef }) as unknown as Matcher,
                ],
                actions: new Press(),
                errorMessage: `The story "${storyRef}" could not be picked`,
              });
            },
          ),
        );
      },
    },
    assertions: {
      checkChainStory(
        this: Opa5,
        storyRef: string,
        stories: readonly string[],
      ): void {
        checkProperty(this, JOURNEY_CHAIN.SELECT_ID, "selectedKey", storyRef);
        checkProperty(this, JOURNEY_CHAIN.HEADER_PANEL_ID, "headerText", storyRef);
        this.waitFor(
          buildControlWait(
            {
              id: JOURNEY_CHAIN.SELECT_ID,
              viewName: JOURNEY_PAGE.VIEW_NAME,
              errorMessage: "The chain's story picker did not render",
            },
            select => {
              Opa5.assert.deepEqual(
                (select as Select).getItems().map(item => item.getKey()),
                stories,
                "The picker offers every story of the workspace",
              );
            },
          ),
        );
        checkHidden(
          this,
          JOURNEY_CHAIN.READ_FAILED_STRIP_ID,
          "The chain read failure strip",
        );
      },
      checkChainReadWhole(this: Opa5, stagesPerStory: readonly string[]): void {
        // One page read holds every story's chain.
        const readStages = (control: UI5Element): string[] =>
          (
            (control.getModel(JOURNEY_CHAIN.MODEL) as JSONModel).getProperty(
              "/page/initiatives",
            ) as { milestones: { storyId: string; tasks: unknown[] }[] }[]
          )
            .flatMap(initiative => initiative.milestones)
            .map(story => `${story.storyId}:${story.tasks.length}`)
            .sort();
        this.waitFor(
          buildControlWait(
            {
              id: JOURNEY_CHAIN.SELECT_ID,
              viewName: JOURNEY_PAGE.VIEW_NAME,
              errorMessage: "The chain's story picker did not render",
            },
            select => {
              Opa5.assert.deepEqual(
                readStages(select),
                stagesPerStory,
                "The page read carries every story's chain",
              );
            },
          ),
        );
      },
      checkChainHeader(
        this: Opa5,
        facts: ChainHeaderFacts,
        titles: readonly string[],
      ): void {
        checkProperty(this, JOURNEY_CHAIN.HEADER_PANEL_ID, "headerText", facts.storyRef);
        checkProperty(this, JOURNEY_CHAIN.TYPE_ID, "text", facts.type);
        checkProperty(this, JOURNEY_CHAIN.DESCRIPTION_ID, "text", facts.description);
        checkProperty(this, JOURNEY_CHAIN.SHIPS_UI_ID, "text", facts.shipsUi);
        checkProperty(this, JOURNEY_CHAIN.TASK_COUNT_ID, "text", facts.taskCount);
        this.waitFor(
          buildControlWait(
            {
              id: JOURNEY_CHAIN.HEADER_PANEL_ID,
              viewName: JOURNEY_PAGE.VIEW_NAME,
              errorMessage: "The chain header did not render",
            },
            panel => {
              Opa5.assert.deepEqual(
                (panel as Panel)
                  .getContent()
                  .map(
                    control =>
                      (control as ObjectAttribute).getTitle?.() ??
                      control.getMetadata().getName(),
                  ),
                titles,
                "The chain header states its facts and no derived status",
              );
            },
          ),
        );
      },
      checkChainTaskRows(this: Opa5, rows: readonly ChainTaskRow[]): void {
        checkChainTable(this, readChainTaskRows, rows, "stage rows");
      },
      checkChainSubtaskRows(
        this: Opa5,
        rows: readonly (readonly ChainSubtaskRow[])[],
      ): void {
        checkChainTable(
          this,
          table => readChainSubtaskRows(table, JOURNEY_CHAIN.BUILD_DRIVER),
          rows,
          "workflow steps",
        );
      },
      checkChainNeverRecorded(this: Opa5): void {
        this.waitFor(
          buildControlWait(
            {
              id: JOURNEY_CHAIN.NEVER_RECORDED_ID,
              viewName: JOURNEY_PAGE.VIEW_NAME,
              errorMessage: "The never-recorded state never showed",
            },
            () => {
              Opa5.assert.ok(true, "The chain reads as never recorded");
            },
          ),
        );
        checkHidden(this, JOURNEY_CHAIN.TABLE_ID, "The chain's stage table");
      },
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
      checkSprintStoriesStored(
        this: Opa5,
        sprintName: string,
        storyIds: readonly string[],
      ): void {
        checkDialogOpen(this, JOURNEY_PLANNING.DIALOG_ID, false);
        // No section lists a sprint's stories, so the store is read for their positions.
        const stored: { storyIds?: string[] } = {};
        const holdsOrder = (control: UI5Element): boolean => {
          if (!stored.storyIds) readSprintStoryIds(control, sprintName, stored);
          return (stored.storyIds ?? []).join() === storyIds.join();
        };
        this.waitFor(
          buildControlWait(
            {
              id: JOURNEY_PAGE.TITLE_ID,
              viewName: JOURNEY_PAGE.VIEW_NAME,
              matchers: [holdsOrder],
              errorMessage: `"${sprintName}" never held ${storyIds.join(", ")} in that order`,
            },
            () => {
              Opa5.assert.deepEqual(
                stored.storyIds,
                [...storyIds],
                `"${sprintName}" holds its stories in the order they were saved`,
              );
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
