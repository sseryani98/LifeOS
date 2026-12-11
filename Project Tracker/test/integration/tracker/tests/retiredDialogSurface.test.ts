// What $metadata carries once Plan Sprint, Add Story and Complete open custom
// dialogs: their signatures, and none of the generated-dialog surface they retire.
import {
  connectTrackerService,
  trackerServer,
} from "../../../shared/support/trackerHarness.js";
import {
  ADD_STORY_SIGNATURE,
  DEFAULT_VALUES_TERM,
  GENERATED_FIELD_TERMS,
  PLAN_SPRINT_SIGNATURE,
  PRIOR_OPEN_WORK,
  SINGLE_ACTION,
  SPRINT_STORY_ROW_ANNOTATIONS,
  SPRINT_STORY_ROW_FIELDS,
} from "../data/dialogActionSurface.js";
import {
  BOUND_TO,
  EXPECTED_PARAMETERS,
  PAGE_ACTION,
  RETIRED_SURFACE,
  SPRINT_STORY_ROW,
} from "../data/pageActions.js";
import {
  metadataMentions,
  readBoundSignatureOf,
  readDeclaredTerms,
  readOverloadTermsOf,
  readTypeFieldAnnotationsOf,
  readTypeFieldsOf,
} from "../support/dialogActionSurface.js";
import {
  actionParameterAnnotationsOf,
  boundActionAnnotationsOf,
  boundActionParametersOf,
  serviceMemberKindsOf,
  typePropertiesOf,
} from "../support/serviceAnnotations.js";

describe("the write surface behind the custom dialogs", () => {
  beforeAll(async () => {
    await trackerServer;
    await connectTrackerService();
  });

  describe("Plan Sprint", () => {
    /** The dialog posts a whole sprint to the Workspace it plans into; any other shape refuses its body. */
    it("is bound to the Workspace and takes a name, goal, branch and a list of story rows", () => {
      expect(
        readBoundSignatureOf(PAGE_ACTION.PLAN_SPRINT, BOUND_TO.WORKSPACES),
      ).toEqual(PLAN_SPRINT_SIGNATURE);
    });

    /** A second overload on the view would bring back the generated one-story dialog the custom one replaces. */
    it("is declared once, and no longer on the project view", () => {
      expect(serviceMemberKindsOf(PAGE_ACTION.PLAN_SPRINT)).toEqual(SINGLE_ACTION);
      expect(
        boundActionParametersOf(PAGE_ACTION.PLAN_SPRINT, BOUND_TO.PROJECT_VIEW),
      ).toBeNull();
    });

    /** A mandatory or value-list parameter would let the action refuse a row before the shared handler judges it for both callers. */
    it.each(EXPECTED_PARAMETERS.PLAN_SPRINT)(
      "declares %s with no mandatory, multi-line or value-list term",
      parameter => {
        const parameters = boundActionParametersOf(
          PAGE_ACTION.PLAN_SPRINT,
          BOUND_TO.WORKSPACES,
        );
        const terms = Object.keys(
          actionParameterAnnotationsOf(
            PAGE_ACTION.PLAN_SPRINT,
            BOUND_TO.WORKSPACES,
            parameter,
          ),
        );

        expect(parameters).toContain(parameter);
        expect(
          terms.filter(term =>
            (GENERATED_FIELD_TERMS as readonly string[]).includes(term),
          ),
        ).toEqual([]);
      },
    );

    /** The dialog derives its own defaults and refreshes the page itself, so a leftover pre-fill or side effect would fire for a dialog that no longer exists. */
    it("carries no defaults function and no side effects on any overload", () => {
      expect(readOverloadTermsOf(PAGE_ACTION.PLAN_SPRINT)).toEqual([]);
      expect(readDeclaredTerms()).not.toContain(DEFAULT_VALUES_TERM);
      expect(metadataMentions(RETIRED_SURFACE.DEFAULTS_FUNCTION)).toBe(false);
    });

    /** The dialog's buildPlanSprintDefaults is the one source of the name and branch; a server copy would drift from it. */
    it("no longer offers the sprint-defaults function or its result type", () => {
      expect({
        function: serviceMemberKindsOf(RETIRED_SURFACE.DEFAULTS_FUNCTION),
        type: serviceMemberKindsOf(RETIRED_SURFACE.DEFAULTS_TYPE),
      }).toEqual({ function: [], type: [] });
    });
  });

  describe("the story row Plan Sprint carries", () => {
    /** The dialog's rows and the verb's stories must reach the same shared handler in the same four fields. */
    it("declares story ID, type, description and Ships UI, in that order", () => {
      expect(readTypeFieldsOf(SPRINT_STORY_ROW.TYPE)).toEqual(
        SPRINT_STORY_ROW_FIELDS,
      );
    });

    /** A mandatory row field would refuse at the action with CAP's key, where the verb meets the handler's, forking one rule into two. */
    it("labels each field and marks none of them mandatory", () => {
      expect(
        readTypeFieldAnnotationsOf(SPRINT_STORY_ROW.TYPE, SPRINT_STORY_ROW.FIELDS),
      ).toEqual(SPRINT_STORY_ROW_ANNOTATIONS);
    });
  });

  describe("Add Story and Complete", () => {
    /** The custom dialog posts the four row fields as they are, and a leftover mandatory term would refuse a row before the shared handler sees it. */
    it("keeps Add Story's four plain parameters on the sprint, annotating neither them nor the action", () => {
      expect(
        readBoundSignatureOf(PAGE_ACTION.ADD_STORY, BOUND_TO.INITIATIVES),
      ).toEqual(ADD_STORY_SIGNATURE);
      expect(
        [
          boundActionAnnotationsOf(PAGE_ACTION.ADD_STORY, BOUND_TO.INITIATIVES),
          ...EXPECTED_PARAMETERS.ADD_STORY.map(parameter =>
            actionParameterAnnotationsOf(
              PAGE_ACTION.ADD_STORY,
              BOUND_TO.INITIATIVES,
              parameter,
            ),
          ),
        ],
      ).toEqual([{}, {}, {}, {}, {}]);
    });

    /** Complete's labels titled a generated dialog nothing opens any more; no dialog reads them. */
    it("labels neither Complete nor its parameters", () => {
      expect(
        [
          boundActionAnnotationsOf(PAGE_ACTION.COMPLETE, BOUND_TO.INITIATIVES),
          ...EXPECTED_PARAMETERS.COMPLETE.map(parameter =>
            actionParameterAnnotationsOf(
              PAGE_ACTION.COMPLETE,
              BOUND_TO.INITIATIVES,
              parameter,
            ),
          ),
        ].filter(terms => "@Common.Label" in terms),
      ).toEqual([]);
    });
  });

  describe("the prior-sprint notice", () => {
    /** The notice moved into the dialog, which lists open work from the structured field, so the page's text rendering has no reader left. */
    it("keeps the open-work list on the project view and drops its text rendering", () => {
      expect(typePropertiesOf(BOUND_TO.PROJECT_VIEW)).toContain(PRIOR_OPEN_WORK);
      expect(typePropertiesOf(BOUND_TO.PROJECT_VIEW)).not.toContain(
        RETIRED_SURFACE.OPEN_WORK_TEXT,
      );
      expect(metadataMentions(RETIRED_SURFACE.OPEN_WORK_TEXT)).toBe(false);
    });
  });
});
