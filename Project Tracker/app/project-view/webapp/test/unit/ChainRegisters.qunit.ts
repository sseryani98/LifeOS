/// <reference types="qunit" />
import ChainStorySelector from "com/lifeos/projecttracker/projectview/model/ChainStorySelector";
import formatter from "com/lifeos/projecttracker/projectview/model/formatter";

import {
  ACTOR_KIND,
  CHAIN_STORY,
  DECISION_RATIONALE,
  DEFECT_SCOPE,
  DISPLAY_CODE,
  TIMELINE_ROWS,
} from "../data/constants";
import {
  buildChainFormatterHost,
  buildChainStorySelector,
  buildInitiativesWithNewestEmpty,
} from "../support/chainRegistersFakes";

QUnit.module("Chain and registers", () => {
  QUnit.module("chain story selection", () => {
    /** Opening anywhere else disagrees with the next-action card. */
    QUnit.test("defaults to the next action's story", assert => {
      const selector = buildChainStorySelector();

      assert.strictEqual(selector.resolveStory(), CHAIN_STORY.NEXT_ACTION);
    });

    /** No incomplete Task means no next action, so the newest story opens. */
    QUnit.test(
      "falls back to the newest story when there is no next action",
      assert => {
        const selector = buildChainStorySelector({
          nextActionStory: null,
        });

        assert.strictEqual(selector.resolveStory(), CHAIN_STORY.NEWEST);
      },
    );

    /** A fresh empty sprint must not leave nothing selected. */
    QUnit.test("skips a newer sprint that holds no story yet", assert => {
      const selector = buildChainStorySelector({
        nextActionStory: null,
        initiatives: buildInitiativesWithNewestEmpty(),
      });

      assert.strictEqual(selector.resolveStory(), CHAIN_STORY.NEWEST);
    });

    /** The reader's pick beats the default, chainless stories included. */
    QUnit.test("selects the requested story over the default", assert => {
      const selector = buildChainStorySelector();

      assert.strictEqual(
        selector.resolveStory(CHAIN_STORY.CHAINLESS),
        CHAIN_STORY.CHAINLESS,
      );
    });

    /** A stale bookmark falls back to the default, not a blank chain. */
    QUnit.test(
      "falls back to the default for a story this workspace does not hold",
      assert => {
        const selector = buildChainStorySelector();

        assert.strictEqual(
          selector.resolveStory(CHAIN_STORY.UNKNOWN),
          CHAIN_STORY.NEXT_ACTION,
        );
        assert.strictEqual(
          selector.resolveStory(CHAIN_STORY.OTHER_WORKSPACE),
          CHAIN_STORY.NEXT_ACTION,
        );
      },
    );

    /** Keyed off the request alone, a default-opened page shows no chain. */
    QUnit.test("builds the section on the default story's chain", assert => {
      const section = buildChainStorySelector().buildSection();

      assert.strictEqual(section.storyRef, CHAIN_STORY.NEXT_ACTION);
      assert.strictEqual(section.milestone?.storyId, CHAIN_STORY.NEXT_ACTION_ID);
      assert.strictEqual(section.failed, false);
    });

    /** A swapped or missing sort reorders the picker. */
    QUnit.test("offers every story in sprint then story position order", assert => {
      const section = buildChainStorySelector().buildSection();

      assert.deepEqual(section.stories, [...CHAIN_STORY.ORDER]);
    });

    /** No story yet shows the no-story text, not a selector over nothing. */
    QUnit.test("builds an empty section for a workspace with no story", assert => {
      const section = buildChainStorySelector({
        nextActionStory: null,
        initiatives: [],
      }).buildSection();

      assert.strictEqual(section.storyRef, null);
      assert.strictEqual(section.milestone, null);
      assert.deepEqual(section.stories, []);
    });
  });

  QUnit.module("chain status", () => {
    /** The chain shows finished stages, so Complete must stay Complete. */
    QUnit.test("labels a Complete Task or Subtask as Complete", assert => {
      assert.strictEqual(
        buildChainFormatterHost().formatStatusText(
          DISPLAY_CODE.STATUS_COMPLETE,
        ),
        "statusComplete",
      );
    });

    /** Complete is done work: success state and its own icon. */
    QUnit.test("gives Complete the success state and icon", assert => {
      assert.deepEqual(
        [
          formatter.formatStatusState(DISPLAY_CODE.STATUS_COMPLETE),
          formatter.formatStatusIcon(DISPLAY_CODE.STATUS_COMPLETE),
        ],
        ["Success", "sap-icon://accept"],
      );
    });

    /** Adding Complete must not move the queue's and card's open states. */
    QUnit.test("keeps Not Started and In Progress as they were", assert => {
      const host = buildChainFormatterHost();

      assert.deepEqual(
        [
          host.formatStatusText(DISPLAY_CODE.STATUS_NOT_STARTED),
          host.formatStatusText(DISPLAY_CODE.STATUS_IN_PROGRESS),
        ],
        ["statusNotStarted", "statusInProgress"],
      );
    });
  });

  QUnit.module("defect scope", () => {
    /** Scope link and selector share this builder, so they cannot drift. */
    QUnit.test("qualifies a story by its workspace slug", assert => {
      assert.strictEqual(
        ChainStorySelector.formatStoryReference(
          DEFECT_SCOPE.SLUG,
          DEFECT_SCOPE.STORY_ID,
        ),
        DEFECT_SCOPE.STORY_REF,
      );
    });

    /** The qualified form is what lets the cell link to that chain. */
    QUnit.test("names a story-scoped Defect by its qualified story", assert => {
      assert.strictEqual(
        formatter.formatDefectScope(
          DEFECT_SCOPE.SLUG,
          DEFECT_SCOPE.STORY_ID,
          null,
        ),
        DEFECT_SCOPE.STORY_REF,
      );
    });

    /** Migrated Defects have no story; reading only the story blanks them. */
    QUnit.test("names a Defect with no story by its sprint", assert => {
      assert.strictEqual(
        formatter.formatDefectScope(
          DEFECT_SCOPE.SLUG,
          null,
          DEFECT_SCOPE.INITIATIVE_NAME,
        ),
        DEFECT_SCOPE.INITIATIVE_NAME,
      );
    });

    /** A story link wins even when the sprint is linked too. */
    QUnit.test("prefers the story when both links are present", assert => {
      assert.strictEqual(
        formatter.formatDefectScope(
          DEFECT_SCOPE.SLUG,
          DEFECT_SCOPE.STORY_ID,
          DEFECT_SCOPE.INITIATIVE_NAME,
        ),
        DEFECT_SCOPE.STORY_REF,
      );
    });
  });

  QUnit.module("decision rationale", () => {
    /** A blank reads as a load failure, an invented reason is false history. */
    QUnit.test(
      "states explicitly that a null rationale was not recorded",
      assert => {
        assert.strictEqual(
          buildChainFormatterHost().formatRationaleText(null),
          "rationaleNotRecorded",
        );
      },
    );

    /** The recorded reason is the record, so it renders verbatim. */
    QUnit.test("renders a recorded rationale as written", assert => {
      assert.strictEqual(
        buildChainFormatterHost().formatRationaleText(
          DECISION_RATIONALE.RECORDED,
        ),
        DECISION_RATIONALE.RECORDED,
      );
    });
  });

  QUnit.module("activity actor", () => {
    /** Sandro is the only human identity. */
    QUnit.test("labels a human actor's row human", assert => {
      assert.strictEqual(
        buildChainFormatterHost().formatActorText(ACTOR_KIND.HUMAN),
        "actorHuman",
      );
    });

    /** Agents and the migration are instruments, not users. */
    QUnit.test("labels agent and migration rows machine", assert => {
      const host = buildChainFormatterHost();

      assert.deepEqual(
        [
          host.formatActorText(ACTOR_KIND.AGENT),
          host.formatActorText(ACTOR_KIND.SYSTEM),
        ],
        ["actorMachine", "actorMachine"],
      );
    });

    /** Both day-one rows are the migration's, neither may read as human. */
    QUnit.test("labels both day-one rows machine", assert => {
      const host = buildChainFormatterHost();

      assert.deepEqual(
        TIMELINE_ROWS.DAY_ONE.map(row => host.formatActorText(row.actorKind)),
        ["actorMachine", "actorMachine"],
      );
    });

    /** One kind has a verb and a form writer; the kind would misfile one. */
    QUnit.test("splits one event kind by actor, not by kind", assert => {
      const host = buildChainFormatterHost();

      assert.deepEqual(
        TIMELINE_ROWS.SPRINT_PLANNED.map(row =>
          host.formatActorText(row.actorKind),
        ),
        ["actorMachine", "actorHuman"],
      );
    });

    /** The split must read in colour as it does in text. */
    QUnit.test("gives human and machine their states", assert => {
      assert.deepEqual(
        [
          formatter.formatActorState(ACTOR_KIND.HUMAN),
          formatter.formatActorState(ACTOR_KIND.AGENT),
          formatter.formatActorState(ACTOR_KIND.SYSTEM),
        ],
        ["Information", "None", "None"],
      );
    });

    /** The split must read without colour too. */
    QUnit.test("gives human and machine their icons", assert => {
      assert.deepEqual(
        [
          formatter.formatActorIcon(ACTOR_KIND.HUMAN),
          formatter.formatActorIcon(ACTOR_KIND.AGENT),
          formatter.formatActorIcon(ACTOR_KIND.SYSTEM),
        ],
        [
          "sap-icon://person-placeholder",
          "sap-icon://machine",
          "sap-icon://machine",
        ],
      );
    });
  });
});
