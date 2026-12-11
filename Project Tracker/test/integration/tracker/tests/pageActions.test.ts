// The two header writes FE still generates dialogs for: where each is bound,
// how each parameter renders, what blocks OK, what pre-fills it, and what each
// write refreshes. Declarations are read from the served $metadata.
import {
  connectTrackerService,
  trackerServer,
} from "../../../shared/support/trackerHarness.js";
import {
  BOUND_TO,
  CODE_COLUMN,
  EXPECTED_PARAMETERS,
  FOCUS_DEFAULT_PATH,
  MANDATORY_FIELD_CONTROL,
  MULTI_LINE_PARAMETERS,
  NARRATIVE_KIND_OPTIONS,
  PAGE_ACTION,
  SIDE_EFFECT_CASES,
} from "../data/pageActions.js";
import { HEADER_FORM } from "../../../../srv/modules/tracker/constants.js";
import {
  readValueListCodes,
  readValueListOptions,
  sideEffectPathsOf,
  valueListOf,
} from "../support/pageActionDialogs.js";
import {
  actionParameterAnnotationsOf,
  boundActionParametersOf,
  entityAnnotationsOf,
} from "../support/serviceAnnotations.js";

describe("the page's bound-action dialogs", () => {
  beforeAll(async () => {
    await trackerServer;
    await connectTrackerService();
  });

  describe("where each write is bound", () => {
    /** The page invokes each write on the context it already holds, so a write bound elsewhere cannot be reached from its button. */
    it("binds focus and narrative to the project view, and Add Story and Complete to the sprint", () => {
      expect({
        saveFocus: boundActionParametersOf(
          PAGE_ACTION.SAVE_FOCUS,
          BOUND_TO.PROJECT_VIEW,
        ),
        addNarrativeEntry: boundActionParametersOf(
          PAGE_ACTION.ADD_NARRATIVE_ENTRY,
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
        addStory: EXPECTED_PARAMETERS.ADD_STORY,
        complete: EXPECTED_PARAMETERS.COMPLETE,
      });
    });

    /** A second Workspace-bound door to the same write would refresh nothing the page shows, since side effects hang on the view's overload. */
    it("leaves neither header write bound to the Workspace any more", () => {
      expect([
        boundActionParametersOf(PAGE_ACTION.SAVE_FOCUS, BOUND_TO.WORKSPACES),
        boundActionParametersOf(
          PAGE_ACTION.ADD_NARRATIVE_ENTRY,
          BOUND_TO.WORKSPACES,
        ),
      ]).toEqual([null, null]);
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

    /** The dialog offers what the projection serves and the Validator accepts what the constant lists; apart, a kind is offered then refused, or accepted but never offered. */
    it("offers exactly the kinds the narrative write accepts", async () => {
      const { collectionPath } = valueListOf(
        PAGE_ACTION.ADD_NARRATIVE_ENTRY,
        BOUND_TO.PROJECT_VIEW,
        "kind",
      );

      expect(await readValueListCodes(String(collectionPath))).toEqual(
        [...HEADER_FORM.NARRATIVE_KINDS].sort((left, right) =>
          left.localeCompare(right),
        ),
      );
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
  });

  describe("what blocks OK", () => {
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
