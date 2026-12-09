/// <reference types="qunit" />
import { CHAIN_ROUTE } from "../data/constants";
import { buildChainRoute } from "../support/chainRouteFakes";

QUnit.module("Chain route", () => {
  /** A shared link must reopen on its story. */
  QUnit.test("reads the story the route's query carries", assert => {
    const { route } = buildChainRoute(CHAIN_ROUTE.HASH);

    assert.strictEqual(route.readStory(), CHAIN_ROUTE.STORY_REF);
  });

  /** A bare URL names no story, so the chain takes its default. */
  QUnit.test("reads no story from a route that carries none", assert => {
    const { route } = buildChainRoute(CHAIN_ROUTE.BARE_HASH);

    assert.strictEqual(route.readStory(), undefined);
  });

  /** Every pick would otherwise fill the history the back button walks. */
  QUnit.test(
    "writes the story into the hash without a history step",
    assert => {
      const { route, writes } = buildChainRoute(CHAIN_ROUTE.BARE_HASH);

      route.writeStory(CHAIN_ROUTE.STORY_REF);

      assert.deepEqual(writes, [
        { hash: CHAIN_ROUTE.HASH, direction: CHAIN_ROUTE.HISTORY_DIRECTION },
      ]);
    },
  );

  /** A spelling mismatch breaks copied links with every test still green. */
  QUnit.test("reads back the story it wrote", assert => {
    const { route } = buildChainRoute(CHAIN_ROUTE.BARE_HASH);

    route.writeStory(CHAIN_ROUTE.STORY_REF);

    assert.strictEqual(route.readStory(), CHAIN_ROUTE.STORY_REF);
  });
});
