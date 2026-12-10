// The page's writes as FE generates their dialogs: where each action is bound,
// how each parameter renders, what blocks OK, what pre-fills it, and what each
// write refreshes. Declarations are read from the served $metadata.
import { seedSecondWorkspace } from "../../../shared/support/seedWorld.js";
import {
  connectTrackerService,
  trackerServer,
} from "../../../shared/support/trackerHarness.js";
import {
  BOUND_TO,
  CODE_COLUMN,
  EXPECTED_PARAMETERS,
  FOCUS_DEFAULT_PATH,
  FRICEW_TYPE_OPTIONS,
  GIT_FACT_PARAMETERS,
  MANDATORY_FIELD_CONTROL,
  MIGRATED_PLAN_DEFAULTS,
  MULTI_LINE_PARAMETERS,
  NARRATIVE_KIND_OPTIONS,
  NINTH_SPRINT,
  NINTH_SPRINT_STORY,
  NINTH_SPRINT_SUCCESSOR_DEFAULTS,
  NO_SPRINT_PLAN_DEFAULTS,
  PAGE_ACTION,
  SIDE_EFFECT_CASES,
  SPRINT_REQUIRED_PARAMETERS,
  STORY_DIALOGS,
  STORY_PARAMETERS,
} from "../data/pageActions.js";
import {
  readPlanSprintDefaults,
  readValueListOptions,
  sideEffectPathsOf,
  valueListOf,
} from "../support/pageActionDialogs.js";
import {
  seedSprintPlanningWorld,
  type SprintPlanningWorld,
} from "../support/seedSprintPlanning.js";
import {
  actionParameterAnnotationsOf,
  boundActionParametersOf,
  entityAnnotationsOf,
} from "../support/serviceAnnotations.js";
import { planSprint } from "../support/sprintPlanningActions.js";

describe("the page's bound-action dialogs", () => {
  beforeAll(async () => {
    await trackerServer;
    await connectTrackerService();
  });

  describe("where each write is bound", () => {
    /** The page invokes each write on the context it already holds, so a write bound elsewhere cannot be reached from its button. */
    it("binds focus, narrative and Plan Sprint to the project view, and Add Story and Complete to the sprint", () => {
      expect({
        saveFocus: boundActionParametersOf(
          PAGE_ACTION.SAVE_FOCUS,
          BOUND_TO.PROJECT_VIEW,
        ),
        addNarrativeEntry: boundActionParametersOf(
          PAGE_ACTION.ADD_NARRATIVE_ENTRY,
          BOUND_TO.PROJECT_VIEW,
        ),
        planSprint: boundActionParametersOf(
          PAGE_ACTION.PLAN_SPRINT,
          BOUND_TO.PROJECT_VIEW,
        ),
        addStory: boundActionParametersOf(
          PAGE_ACTION.ADD_STORY,
          BOUND_TO.INITIATIVES,
        ),
        complete: boundActionParametersOf(
          PAGE_ACTION.COMPLETE,
          BOUND_TO.INITIATIVES,
        ),
      }).toEqual({
        saveFocus: EXPECTED_PARAMETERS.SAVE_FOCUS,
        addNarrativeEntry: EXPECTED_PARAMETERS.ADD_NARRATIVE_ENTRY,
        planSprint: EXPECTED_PARAMETERS.PLAN_SPRINT,
        addStory: EXPECTED_PARAMETERS.ADD_STORY,
        complete: EXPECTED_PARAMETERS.COMPLETE,
      });
    });

    /** A second Workspace-bound door to the same write would refresh nothing the page shows, since side effects hang on the view's overload. */
    it("leaves no header or planning write bound to the Workspace any more", () => {
      expect([
        boundActionParametersOf(PAGE_ACTION.SAVE_FOCUS, BOUND_TO.WORKSPACES),
        boundActionParametersOf(
          PAGE_ACTION.ADD_NARRATIVE_ENTRY,
          BOUND_TO.WORKSPACES,
        ),
        boundActionParametersOf(PAGE_ACTION.PLAN_SPRINT, BOUND_TO.WORKSPACES),
      ]).toEqual([null, null, null]);
    });
  });

  describe("how each parameter renders", () => {
    /** Long text typed into a single-line input is unreadable while it is written, so every LargeString must open multi-line. */
    it.each(MULTI_LINE_PARAMETERS)(
      "renders $action's $parameter as a multi-line field",
      ({ action, boundTo, parameter }) => {
        expect(
          actionParameterAnnotationsOf(action, boundTo, parameter)[
            "@UI.MultiLineText"
          ],
        ).toBe(true);
      },
    );

    /** The kind list is the only thing stopping a person picking a kind a verb or migration owns, so it must offer exactly the human three and write the code. */
    it("offers the narrative kind as a fixed dropdown of exactly Status Update, Checkpoint and Lesson", async () => {
      const valueList = valueListOf(
        PAGE_ACTION.ADD_NARRATIVE_ENTRY,
        BOUND_TO.PROJECT_VIEW,
        "kind",
      );

      expect(valueList.collectionPath).not.toBeNull();
      expect(valueList.fixedValues).toBe(true);
      expect(valueList.mappings).toContainEqual({
        local: "kind",
        valueListProperty: CODE_COLUMN,
      });
      expect(
        await readValueListOptions(String(valueList.collectionPath)),
      ).toEqual(NARRATIVE_KIND_OPTIONS);
    });

    /** The filtered kind list is a view of the code list, so it must refuse to become a way to add, change or remove a code. */
    it("serves the narrative kinds from a read-only projection", () => {
      const { collectionPath } = valueListOf(
        PAGE_ACTION.ADD_NARRATIVE_ENTRY,
        BOUND_TO.PROJECT_VIEW,
        "kind",
      );

      expect(entityAnnotationsOf(String(collectionPath))).toMatchObject({
        "@Capabilities.InsertRestrictions": { Insertable: false },
        "@Capabilities.UpdateRestrictions": { Updatable: false },
        "@Capabilities.DeleteRestrictions": { Deletable: false },
      });
    });

    /** A typed story type only fails after OK, so both story dialogs must offer the six code-list types as a dropdown that writes the code. */
    it.each(STORY_DIALOGS)(
      "offers %s's story type as a fixed dropdown of the six code-list types",
      async (action, boundTo) => {
        const valueList = valueListOf(action, boundTo, "fricewType");

        expect(valueList.collectionPath).not.toBeNull();
        expect(valueList.fixedValues).toBe(true);
        expect(valueList.mappings).toContainEqual({
          local: "fricewType",
          valueListProperty: CODE_COLUMN,
        });
        expect(
          (await readValueListOptions(String(valueList.collectionPath))).map(
            option => option.code,
          ),
        ).toEqual(FRICEW_TYPE_OPTIONS);
      },
    );
  });

  describe("what blocks OK", () => {
    /** A sprint born with a half-typed story would plan a row the server then refuses; FE blocks OK only on a field marked mandatory. */
    it("blocks Plan Sprint until every story field is given, leaving Ships UI without a default", () => {
      const storyControls = STORY_PARAMETERS.map(
        parameter =>
          actionParameterAnnotationsOf(
            PAGE_ACTION.PLAN_SPRINT,
            BOUND_TO.PROJECT_VIEW,
            parameter,
          )["@Common.FieldControl"],
      );

      expect(storyControls).toEqual(
        STORY_PARAMETERS.map(() => MANDATORY_FIELD_CONTROL),
      );
      expect(
        actionParameterAnnotationsOf(
          PAGE_ACTION.PLAN_SPRINT,
          BOUND_TO.PROJECT_VIEW,
          "shipsUi",
        )["@UI.ParameterDefaultValue"],
      ).toBeUndefined();
    });

    /** The Initiative requires both columns, so a dialog that lets them through only fails at the row, against the column, not the field. */
    it("blocks Plan Sprint until the sprint's name and branch are given", () => {
      expect(
        SPRINT_REQUIRED_PARAMETERS.map(
          parameter =>
            actionParameterAnnotationsOf(
              PAGE_ACTION.PLAN_SPRINT,
              BOUND_TO.PROJECT_VIEW,
              parameter,
            )["@Common.FieldControl"],
        ),
      ).toEqual(SPRINT_REQUIRED_PARAMETERS.map(() => MANDATORY_FIELD_CONTROL));
    });

    /** Add Story writes the same row as Plan Sprint's first story, while Complete's git facts are refused under their own keys and must stay optional. */
    it("blocks Add Story on the same story fields while Complete's git facts stay optional", () => {
      const storyControls = STORY_PARAMETERS.map(
        parameter =>
          actionParameterAnnotationsOf(
            PAGE_ACTION.ADD_STORY,
            BOUND_TO.INITIATIVES,
            parameter,
          )["@Common.FieldControl"],
      );
      const factControls = GIT_FACT_PARAMETERS.map(
        parameter =>
          actionParameterAnnotationsOf(
            PAGE_ACTION.COMPLETE,
            BOUND_TO.INITIATIVES,
            parameter,
          )["@Common.FieldControl"],
      );

      expect(storyControls).toEqual(
        STORY_PARAMETERS.map(() => MANDATORY_FIELD_CONTROL),
      );
      expect(
        actionParameterAnnotationsOf(
          PAGE_ACTION.ADD_STORY,
          BOUND_TO.INITIATIVES,
          "shipsUi",
        )["@UI.ParameterDefaultValue"],
      ).toBeUndefined();
      expect(factControls).toEqual([undefined, undefined]);
    });

    /** An empty entry says nothing, and its own form key is withdrawn, so only the mandatory marker stops the dialog sending it. */
    it("blocks the narrative entry until its text is given", () => {
      expect(
        actionParameterAnnotationsOf(
          PAGE_ACTION.ADD_NARRATIVE_ENTRY,
          BOUND_TO.PROJECT_VIEW,
          "text",
        )["@Common.FieldControl"],
      ).toBe(MANDATORY_FIELD_CONTROL);
    });
  });

  describe("what pre-fills a dialog", () => {
    let world: SprintPlanningWorld;

    beforeEach(async () => {
      world = await seedSprintPlanningWorld();
    });

    /** Editing the focus starts from the stored one, so the field must read the view's value, not a literal or nothing. */
    it("opens the focus dialog on the view's stored focus", () => {
      expect(
        actionParameterAnnotationsOf(
          PAGE_ACTION.SAVE_FOCUS,
          BOUND_TO.PROJECT_VIEW,
          "currentFocus",
        )["@UI.ParameterDefaultValue"],
      ).toEqual({ $Path: FOCUS_DEFAULT_PATH });
    });

    /** FE resolves the defaults function by its qualified name, and the next sprint is the current one incremented, with its branch named after it. */
    it("opens Plan Sprint on the current sprint's successor and its branch, through a qualified defaults function", async () => {
      const defaults = await readPlanSprintDefaults(world.workspaceId);

      expect(defaults.functionName).toMatch(/^TrackerService\./);
      expect(defaults.values).toMatchObject(MIGRATED_PLAN_DEFAULTS);
    });

    /** Ships UI decides the chain's length and has no default, so the defaults function must never answer it. */
    it("never pre-fills Ships UI", async () => {
      const defaults = await readPlanSprintDefaults(world.workspaceId);

      expect(defaults.functionName).not.toBeNull();
      expect(defaults.values.shipsUi ?? null).toBeNull();
    });

    /** The increment is arithmetic on the sprint number, so a ninth sprint's successor is the tenth, not a character past nine. */
    it("carries the sprint number into two digits once the ninth sprint is current", async () => {
      await planSprint(world.workspaceId, NINTH_SPRINT, NINTH_SPRINT_STORY);

      const defaults = await readPlanSprintDefaults(world.workspaceId);

      expect(defaults.values).toMatchObject(NINTH_SPRINT_SUCCESSOR_DEFAULTS);
    });

    /** A new workspace needs its first sprint most; with no current sprint to increment the defaults must still answer, not fail the dialog. */
    it("opens Plan Sprint with an empty name and the bare branch prefix when the workspace has no sprint", async () => {
      const emptyWorkspaceId = await seedSecondWorkspace();

      const defaults = await readPlanSprintDefaults(emptyWorkspaceId);

      expect(defaults.values).toEqual(NO_SPRINT_PLAN_DEFAULTS);
    });
  });

  describe("what each write refreshes", () => {
    /** The page refreshes nothing by hand, so a write whose side effects omit a property or table leaves it stale until a reload. */
    it.each(SIDE_EFFECT_CASES)(
      "declares %s's changed properties and tables as side effects",
      (action, expected) => {
        const declared = sideEffectPathsOf(action, BOUND_TO.PROJECT_VIEW);

        expect(declared.properties).toEqual(
          expect.arrayContaining([...expected.properties]),
        );
        expect(declared.entities).toEqual(
          expect.arrayContaining([...expected.entities]),
        );
      },
    );
  });
});
