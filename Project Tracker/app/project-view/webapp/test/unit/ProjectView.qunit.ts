/// <reference types="qunit" />
import type JSONModel from "sap/ui/model/json/JSONModel";

import {
  CHAIN_DEFECT,
  CHAIN_ROUTE,
  CHAIN_STORY,
  PAGE_STATE,
  READ_FAILURE,
  WORKSPACE_ROW_PATH,
} from "../data/constants";
import {
  buildChainController,
  buildScopePress,
  buildStoryChange,
} from "../support/chainControllerFakes";
import {
  buildController,
  buildFakeContext,
  buildFakeODataModel,
  flushPromises,
} from "../support/projectViewFakes";
import type { ChainControllerHarness, ControllerHarness } from "../support/types";

const state: { harness: ControllerHarness } = {
  harness: undefined as unknown as ControllerHarness,
};

const readPageState = (): JSONModel =>
  state.harness.view.getModel(PAGE_STATE.MODEL) as JSONModel;

QUnit.module("ProjectView controller", hooks => {
  hooks.afterEach(() => {
    state.harness.restore();
  });

  QUnit.module("with a workspace in the store", () => {
    /** The FPM page must still run FE's own init, or the macros tables lose their page models. */
    QUnit.test("runs the FE page controller init", async assert => {
      state.harness = buildController(
        buildFakeODataModel([buildFakeContext(WORKSPACE_ROW_PATH.FIRST)]).model,
      );
      await flushPromises();

      assert.strictEqual(state.harness.frameworkInits, 1);
    });

    /** Every section renders off the one page binding, so the view must take the workspace's context. */
    QUnit.test("binds the view to the workspace row", async assert => {
      state.harness = buildController(
        buildFakeODataModel([buildFakeContext(WORKSPACE_ROW_PATH.FIRST)]).model,
      );
      await flushPromises();

      assert.deepEqual(
        state.harness.view.bindingContexts.map(context => context.getPath()),
        [WORKSPACE_ROW_PATH.FIRST],
      );
    });

    /** The page stays busy until the read lands; a page left busy never shows its sections. */
    QUnit.test("clears busy and raises no failure once the read lands", async assert => {
      state.harness = buildController(
        buildFakeODataModel([buildFakeContext(WORKSPACE_ROW_PATH.FIRST)]).model,
      );
      await flushPromises();

      assert.strictEqual(readPageState().getProperty(PAGE_STATE.BUSY), false);
      assert.strictEqual(readPageState().getProperty(PAGE_STATE.READ_FAILED), false);
    });
  });

  QUnit.module("with an empty store", () => {
    /** An empty store is a state, not a failure: the view stays unbound so every section reads empty. */
    QUnit.test("leaves the view unbound and raises no failure", async assert => {
      state.harness = buildController(buildFakeODataModel([]).model);
      await flushPromises();

      assert.deepEqual(state.harness.view.bindingContexts, []);
      assert.strictEqual(readPageState().getProperty(PAGE_STATE.READ_FAILED), false);
      assert.strictEqual(readPageState().getProperty(PAGE_STATE.BUSY), false);
    });
  });

  QUnit.module("when the read fails", () => {
    /** A dead backend must surface as the page's one failure strip, never as a page that looks empty. */
    QUnit.test("raises the read failure and clears busy", async assert => {
      const odata = buildFakeODataModel([]);
      odata.rejectNextRead(READ_FAILURE.MESSAGE);
      state.harness = buildController(odata.model);
      await flushPromises();

      assert.strictEqual(readPageState().getProperty(PAGE_STATE.READ_FAILED), true);
      assert.strictEqual(readPageState().getProperty(PAGE_STATE.BUSY), false);
      assert.deepEqual(state.harness.view.bindingContexts, []);
    });
  });
});

QUnit.module("ProjectView controller — chain story selection", hooks => {
  const chainState: { harness?: ChainControllerHarness } = {};

  hooks.afterEach(() => {
    chainState.harness?.restore();
  });

  /** A copied link must reopen on its story, not the next action's. */
  QUnit.test("opens the chain on the story the route carries", async assert => {
    chainState.harness = buildChainController(CHAIN_ROUTE.CHAINLESS_HASH, null);
    await flushPromises();

    assert.strictEqual(chainState.harness.readChain().getProperty("/storyRef"), CHAIN_STORY.CHAINLESS);
    assert.strictEqual(
      chainState.harness.readChain().getProperty("/milestone/storyId"),
      CHAIN_STORY.CHAINLESS_ID,
    );
  });

  /** A pick not in the route makes a copied link reopen the wrong story. */
  QUnit.test("shows a picked story's chain and writes it to the route", async assert => {
    chainState.harness = buildChainController(CHAIN_ROUTE.BARE_HASH, null);
    await flushPromises();

    chainState.harness.controller.onSelectChainStoryChange(buildStoryChange(CHAIN_STORY.CHAINLESS));

    assert.strictEqual(chainState.harness.readChain().getProperty("/storyRef"), CHAIN_STORY.CHAINLESS);
    assert.strictEqual(
      chainState.harness.readChain().getProperty("/milestone/storyId"),
      CHAIN_STORY.CHAINLESS_ID,
    );
    assert.deepEqual(chainState.harness.hashWrites, [
      { hash: CHAIN_ROUTE.CHAINLESS_HASH, direction: CHAIN_ROUTE.HISTORY_DIRECTION },
    ]);
  });

  /** Keyed off the sprint or the display text, the link opens no chain. */
  QUnit.test("opens and scrolls to the chain of a Defect's story from its Scope link", async assert => {
    chainState.harness = buildChainController(CHAIN_ROUTE.BARE_HASH, null);
    await flushPromises();

    chainState.harness.controller.onLinkDefectScopePress(
      buildScopePress(chainState.harness.readChain()),
    );

    assert.strictEqual(chainState.harness.readChain().getProperty("/storyRef"), CHAIN_STORY.CHAINLESS);
    assert.deepEqual(chainState.harness.hashWrites, [
      { hash: CHAIN_ROUTE.CHAINLESS_HASH, direction: CHAIN_ROUTE.HISTORY_DIRECTION },
    ]);
    assert.deepEqual(chainState.harness.scrolledTo, [CHAIN_DEFECT.SECTION_ID]);
  });

  /** A write re-reads the chain; it must not snap back to the first story. */
  QUnit.test("keeps the picked story over the route's after a write", async assert => {
    chainState.harness = buildChainController(CHAIN_ROUTE.CHAINLESS_HASH, null);
    await flushPromises();
    chainState.harness.controller.onSelectChainStoryChange(buildStoryChange(CHAIN_STORY.NEWEST));

    chainState.harness.controller.onButtonSaveFocusPress();
    await flushPromises();

    assert.strictEqual(chainState.harness.readChain().getProperty("/storyRef"), CHAIN_STORY.NEWEST);
  });

  /** The header already landed, so a chain failure must not blank the page. */
  QUnit.test("raises the chain's failure strip and leaves the page read standing", async assert => {
    chainState.harness = buildChainController(CHAIN_ROUTE.BARE_HASH, READ_FAILURE.MESSAGE);
    await flushPromises();

    assert.strictEqual(chainState.harness.readChain().getProperty("/failed"), true);
    assert.strictEqual(chainState.harness.readPageState().getProperty(PAGE_STATE.READ_FAILED), false);
    assert.strictEqual(chainState.harness.readPageState().getProperty(PAGE_STATE.BUSY), false);
  });
});
