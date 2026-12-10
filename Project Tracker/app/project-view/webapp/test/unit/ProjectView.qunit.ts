/// <reference types="qunit" />
import {
  CHAIN_ROUTE,
  INITIATIVE_REREAD,
  MILESTONE_PATH,
  PAGE_ACTION,
  PAGE_ACTION_FAILURE,
  PAGE_ROW,
  PAGE_STATE,
  READ_FAILURE,
  SPRINT_BUILD_TASK,
  STORY_ROW,
} from "../data/constants";
import {
  buildPageController,
  buildStoryRowPress,
  flushPendingWork,
} from "../support/pageControllerFakes";

const state: { harness?: ReturnType<typeof buildPageController> } = {};

/**
 * Opens the page on one hash and lets its reads settle.
 * @param options how the store and the route answer
 * @returns the harness
 */
const openPage = async (
  options: Parameters<typeof buildPageController>[0],
): Promise<ReturnType<typeof buildPageController>> => {
  state.harness = buildPageController(options);
  await flushPendingWork();
  return state.harness;
};

/**
 * Reads where in the run the page's context arrived.
 * @param harness the page harness
 * @returns the timeline index of the first view binding, or -1
 */
const findViewContextArrival = (harness: ReturnType<typeof buildPageController>): number =>
  harness.timeline.findIndex(entry => entry.startsWith("view "));

/**
 * Reads where in the run a control was first bound to one path.
 * @param harness the page harness
 * @param path the bound path
 * @returns the timeline index, or -1 when nothing was bound to it
 */
const findBinding = (harness: ReturnType<typeof buildPageController>, path: string): number =>
  harness.timeline.indexOf(`bind ${path}`);

/**
 * Reads the last path any control was bound to under one entity set.
 * @param harness the page harness
 * @param entitySet the set's path prefix, such as "/Milestones("
 * @returns the path, or undefined when nothing was bound there
 */
const readLastBinding = (
  harness: ReturnType<typeof buildPageController>,
  entitySet: string,
): string | undefined =>
  harness.timeline
    .filter(entry => entry.startsWith(`bind ${entitySet}`))
    .map(entry => entry.slice("bind ".length))
    .pop();

QUnit.module("ProjectView controller", hooks => {
  hooks.afterEach(() => {
    state.harness?.restore();
    state.harness = undefined;
  });

  QUnit.module("page read", () => {
    /** The FPM page must still run FE's own init, or the macros tables lose their page models. */
    QUnit.test("runs the FE page controller init", async assert => {
      const harness = await openPage({ hash: CHAIN_ROUTE.BARE_HASH });

      assert.strictEqual(harness.frameworkInits, 1);
    });

    /** Header and next action render off this one binding; without it the page reads empty. */
    QUnit.test("binds the view to the workspace row", async assert => {
      const harness = await openPage({ hash: CHAIN_ROUTE.BARE_HASH });

      assert.deepEqual(harness.viewContexts, [PAGE_ROW.PATH]);
    });

    /** A page left busy never shows its sections. */
    QUnit.test("clears busy and raises no failure once the read lands", async assert => {
      const harness = await openPage({ hash: CHAIN_ROUTE.BARE_HASH });

      assert.strictEqual(harness.readPageState().getProperty(PAGE_STATE.BUSY), false);
      assert.strictEqual(harness.readPageState().getProperty(PAGE_STATE.READ_FAILED), false);
    });

    /** An empty store is a state, not a failure: every section reads empty. */
    QUnit.test("leaves the view unbound and raises no failure for an empty store", async assert => {
      const harness = await openPage({ hash: CHAIN_ROUTE.BARE_HASH, workspace: "empty" });

      assert.deepEqual(harness.viewContexts, []);
      assert.strictEqual(harness.readPageState().getProperty(PAGE_STATE.READ_FAILED), false);
      assert.strictEqual(harness.readPageState().getProperty(PAGE_STATE.BUSY), false);
    });

    /** A dead backend must surface as the page's one failure strip, never as a page that looks empty. */
    QUnit.test("raises the read failure and clears busy when the read fails", async assert => {
      const harness = await openPage({
        hash: CHAIN_ROUTE.BARE_HASH,
        workspace: READ_FAILURE.MESSAGE,
      });

      assert.strictEqual(harness.readPageState().getProperty(PAGE_STATE.READ_FAILED), true);
      assert.strictEqual(harness.readPageState().getProperty(PAGE_STATE.BUSY), false);
      assert.deepEqual(harness.viewContexts, []);
    });
  });

  QUnit.module("chain binding", () => {
    /** Bound after the page context, the Tasks table blanks every table on the page. */
    QUnit.test("binds the chain to the route's story before the page context arrives", async assert => {
      const harness = await openPage({ hash: CHAIN_ROUTE.OLDER_HASH });

      const milestone = findBinding(harness, MILESTONE_PATH.OLDER);
      assert.notStrictEqual(milestone, -1, "the route's story's Milestone is bound");
      assert.ok(
        milestone < findViewContextArrival(harness),
        "the Milestone is bound before the page context arrives",
      );
    });

    /** With no story in the route, the chain opens where the next-action card points. */
    QUnit.test("binds the chain to the next action's story when the route names none", async assert => {
      const harness = await openPage({ hash: CHAIN_ROUTE.BARE_HASH });

      const milestone = findBinding(harness, MILESTONE_PATH.NEXT_ACTION);
      assert.notStrictEqual(milestone, -1, "the next action's Milestone is bound");
      assert.ok(milestone < findViewContextArrival(harness));
    });

    /** A stale or foreign bookmark must open the default chain, not a blank one. */
    QUnit.test("binds the next action's story for a route story this workspace does not hold", async assert => {
      const harness = await openPage({ hash: CHAIN_ROUTE.HASH });

      assert.strictEqual(readLastBinding(harness, "/Milestones("), MILESTONE_PATH.NEXT_ACTION);
    });

    /** The Subtasks table must hold its Task before the page context lands, or it blanks the page the same way. */
    QUnit.test("binds the Subtasks to the story's sprint-build Task before the page context arrives", async assert => {
      const harness = await openPage({ hash: CHAIN_ROUTE.BARE_HASH });

      const task = findBinding(harness, SPRINT_BUILD_TASK.NEXT_ACTION_PATH);
      assert.notStrictEqual(task, -1, "the sprint-build Task is bound");
      assert.ok(task < findViewContextArrival(harness));
    });

    /** A chainless story still shows its empty chain; there is no build Task to list steps under. */
    QUnit.test("binds a chainless story's Milestone and no Task", async assert => {
      const harness = await openPage({ hash: CHAIN_ROUTE.CHAINLESS_HASH });

      assert.notStrictEqual(findBinding(harness, MILESTONE_PATH.CHAINLESS), -1);
      assert.ok(findBinding(harness, MILESTONE_PATH.CHAINLESS) < findViewContextArrival(harness));
      assert.strictEqual(readLastBinding(harness, "/Tasks("), undefined);
    });

    /** The header already landed, so a failed story read must not blank the page. */
    QUnit.test("raises the chain's failure strip and leaves the page read standing", async assert => {
      const harness = await openPage({
        hash: CHAIN_ROUTE.BARE_HASH,
        storiesFailure: READ_FAILURE.MESSAGE,
      });

      assert.strictEqual(harness.readChain().getProperty("/failed"), true);
      assert.deepEqual(harness.viewContexts, [PAGE_ROW.PATH]);
      assert.strictEqual(harness.readPageState().getProperty(PAGE_STATE.READ_FAILED), false);
      assert.strictEqual(harness.readPageState().getProperty(PAGE_STATE.BUSY), false);
    });

    /** A freshly planned workspace has no story yet; it must show an empty chain, never the red could-not-read strip. */
    QUnit.test("binds no story and raises no chain failure for a workspace with no stories", async assert => {
      const harness = await openPage({
        hash: CHAIN_ROUTE.BARE_HASH,
        nextActionStory: null,
        stories: [],
      });

      assert.strictEqual(harness.readChain().getProperty("/failed"), false);
      assert.strictEqual(readLastBinding(harness, "/Milestones("), undefined);
      assert.deepEqual(harness.viewContexts, [PAGE_ROW.PATH]);
    });
  });

  QUnit.module("story row press", () => {
    /** Pressing a Stories row is how a story is picked; the chain must follow it. */
    QUnit.test("rebinds the chain to the pressed story's Milestone and build Task", async assert => {
      const harness = await openPage({ hash: CHAIN_ROUTE.BARE_HASH });

      harness.controller.onTableStoriesRowPress(buildStoryRowPress({ ...STORY_ROW.OLDER }));
      await flushPendingWork();

      assert.strictEqual(readLastBinding(harness, "/Milestones("), MILESTONE_PATH.OLDER);
      assert.strictEqual(readLastBinding(harness, "/Tasks("), SPRINT_BUILD_TASK.OLDER_PATH);
    });

    /** A pick not in the route makes a copied link reopen the wrong story, and a history step per pick fills the back button. */
    QUnit.test("writes the pressed story into the route without a history step", async assert => {
      const harness = await openPage({ hash: CHAIN_ROUTE.BARE_HASH });

      harness.controller.onTableStoriesRowPress(buildStoryRowPress({ ...STORY_ROW.OLDER }));
      await flushPendingWork();

      assert.deepEqual(harness.hashWrites, [
        { hash: CHAIN_ROUTE.OLDER_HASH, direction: CHAIN_ROUTE.HISTORY_DIRECTION },
      ]);
    });
  });

  QUnit.module("page writes", () => {
    /** The sprint is planned into the page's own workspace through FE's generated dialog. */
    QUnit.test("invokes planSprint on the page row through the FE edit flow", async assert => {
      const harness = await openPage({ hash: CHAIN_ROUTE.BARE_HASH });

      harness.controller.onButtonPlanSprintPress();
      await flushPendingWork();

      assert.deepEqual(harness.actions, [
        { name: PAGE_ACTION.PLAN_SPRINT, contexts: [PAGE_ROW.PATH] },
      ]);
    });

    /** The focus dialog pre-fills from the page row, so it must be invoked on that row. */
    QUnit.test("invokes saveFocus on the page row when Edit focus is pressed", async assert => {
      const harness = await openPage({ hash: CHAIN_ROUTE.BARE_HASH });

      harness.controller.onButtonEditFocusPress();
      await flushPendingWork();

      assert.deepEqual(harness.actions, [
        { name: PAGE_ACTION.SAVE_FOCUS, contexts: [PAGE_ROW.PATH] },
      ]);
    });

    /** A narrative entry is the workspace's history, written against the page row. */
    QUnit.test("invokes addNarrativeEntry on the page row", async assert => {
      const harness = await openPage({ hash: CHAIN_ROUTE.BARE_HASH });

      harness.controller.onButtonAddNarrativeEntryPress();
      await flushPendingWork();

      assert.deepEqual(harness.actions, [
        { name: PAGE_ACTION.ADD_NARRATIVE_ENTRY, contexts: [PAGE_ROW.PATH] },
      ]);
    });

    /** A story is added to the current sprint; invoked anywhere else it lands on the wrong one. */
    QUnit.test("invokes addStory on the current Initiative", async assert => {
      const harness = await openPage({ hash: CHAIN_ROUTE.BARE_HASH });

      harness.controller.onButtonAddStoryPress();
      await flushPendingWork();

      assert.deepEqual(harness.actions, [
        { name: PAGE_ACTION.ADD_STORY, contexts: [PAGE_ROW.CURRENT_INITIATIVE_PATH] },
      ]);
    });

    /** Completion is the current sprint's transition; aimed elsewhere it closes the wrong sprint. */
    QUnit.test("invokes complete on the current Initiative", async assert => {
      const harness = await openPage({ hash: CHAIN_ROUTE.BARE_HASH });

      harness.controller.onButtonCompleteInitiativePress();
      await flushPendingWork();

      assert.deepEqual(harness.actions, [
        { name: PAGE_ACTION.COMPLETE, contexts: [PAGE_ROW.CURRENT_INITIATIVE_PATH] },
      ]);
    });

    /** The header shows the next sprint only if the page re-reads after the transition lands. */
    QUnit.test("re-reads the page once after completion lands, and not before", async assert => {
      const harness = await openPage({ hash: CHAIN_ROUTE.BARE_HASH });

      harness.controller.onButtonCompleteInitiativePress();
      await flushPendingWork();
      const reReadsBeforeLanding = harness.sideEffectCalls.length;
      harness.resolveActions();
      await flushPendingWork();

      assert.strictEqual(reReadsBeforeLanding, 0);
      assert.strictEqual(harness.sideEffectCalls.length, 1);
      assert.strictEqual(harness.countRefreshes(), 0, "no whole-page refresh stands in for it");
    });

    /** Completion moves the sprint and the health; a path dropped here leaves that part of the header stale after the write. */
    QUnit.test("re-reads the sprint, the health, the stories and the activities after completion", async assert => {
      const harness = await openPage({ hash: CHAIN_ROUTE.BARE_HASH });

      harness.controller.onButtonCompleteInitiativePress();
      harness.resolveActions();
      await flushPendingWork();

      assert.deepEqual(harness.sideEffectCalls, [[...INITIATIVE_REREAD.COMPLETE]]);
    });

    /** A new story can become the next action; a path dropped here leaves the card naming the old one. */
    QUnit.test("re-reads the next action, the stories, the queue and the activities after Add Story", async assert => {
      const harness = await openPage({ hash: CHAIN_ROUTE.BARE_HASH });

      harness.controller.onButtonAddStoryPress();
      harness.resolveActions();
      await flushPendingWork();

      assert.deepEqual(harness.sideEffectCalls, [[...INITIATIVE_REREAD.ADD_STORY]]);
      assert.strictEqual(harness.countRefreshes(), 0);
    });

    /** The page-row actions declare their side effects, so a hand refresh is a second read of everything. */
    QUnit.test("refreshes nothing by hand after a page-row action lands", async assert => {
      const harness = await openPage({ hash: CHAIN_ROUTE.BARE_HASH });

      harness.controller.onButtonPlanSprintPress();
      harness.controller.onButtonEditFocusPress();
      harness.controller.onButtonAddNarrativeEntryPress();
      harness.resolveActions();
      await flushPendingWork();

      assert.strictEqual(harness.actions.length, 3, "all three actions were invoked");
      assert.strictEqual(harness.countRefreshes(), 0);
      assert.deepEqual(harness.sideEffectCalls, []);
    });

    /** A refusal already shows in the action dialog; a second message from the page would repeat it, and a cancel is no error. */
    QUnit.test("shows no message of its own when an action is refused or cancelled", async assert => {
      const harness = await openPage({ hash: CHAIN_ROUTE.BARE_HASH });

      harness.controller.onButtonPlanSprintPress();
      harness.controller.onButtonEditFocusPress();
      harness.controller.onButtonAddNarrativeEntryPress();
      harness.controller.onButtonAddStoryPress();
      harness.controller.onButtonCompleteInitiativePress();
      harness.rejectActions(PAGE_ACTION.REFUSAL);
      await flushPendingWork();

      assert.strictEqual(harness.actions.length, 5, "all five actions were invoked");
      assert.deepEqual(harness.messages, []);
    });

    /** With the sprint unread no dialog opens, so without the page's own error the button does nothing. */
    QUnit.test("shows an error and invokes nothing when the current sprint cannot be read", async assert => {
      const harness = await openPage({
        hash: CHAIN_ROUTE.BARE_HASH,
        initiativeFailure: READ_FAILURE.MESSAGE,
      });

      harness.controller.onButtonAddStoryPress();
      await flushPendingWork();

      assert.deepEqual(harness.actions, []);
      assert.deepEqual(harness.messages, [PAGE_ACTION_FAILURE.INITIATIVE_READ]);
    });

    /** The action has landed by then, so a silent failed re-read leaves a stale header that looks current. */
    QUnit.test("shows an error when the page cannot be re-read after an Initiative action lands", async assert => {
      const harness = await openPage({
        hash: CHAIN_ROUTE.BARE_HASH,
        refreshFailure: READ_FAILURE.MESSAGE,
      });

      harness.controller.onButtonCompleteInitiativePress();
      harness.resolveActions();
      await flushPendingWork();

      assert.deepEqual(harness.messages, [PAGE_ACTION_FAILURE.REFRESH]);
    });

    /** Every write's dialog is FE's, generated from the action's parameters; a hand-built one drifts from them. */
    QUnit.test("opens no dialog of its own for any write", async assert => {
      const harness = await openPage({ hash: CHAIN_ROUTE.BARE_HASH });

      harness.controller.onButtonPlanSprintPress();
      harness.controller.onButtonEditFocusPress();
      harness.controller.onButtonAddNarrativeEntryPress();
      harness.controller.onButtonAddStoryPress();
      harness.controller.onButtonCompleteInitiativePress();
      await flushPendingWork();

      assert.deepEqual(harness.dialogsOpened, []);
    });
  });
});
