/// <reference types="qunit" />
import formatter from "com/lifeos/projecttracker/projectview/model/formatter";
import DateFormat from "sap/ui/core/format/DateFormat";

import {
  DEFECT_CODE,
  DEFECT_NUMBER,
  DISPLAY_CODE,
  GATE_RUN,
  HEADER_CODE,
  HEALTH_REASONS,
  COMPLETION_RESULT,
  STAGE,
} from "../data/constants";
import { buildFormatterHost } from "../support/projectViewFakes";

QUnit.module("formatter", () => {
  QUnit.module("step kind", () => {
    /** Only Recommended is optional work, so only it carries the hint icon; any other kind showing it misreads as skippable. */
    QUnit.test(
      "gives Recommended the hint icon and no other kind any icon",
      assert => {
        assert.strictEqual(
          formatter.formatKindIcon(DISPLAY_CODE.KIND_RECOMMENDED),
          "sap-icon://hint",
        );
        assert.strictEqual(
          formatter.formatKindIcon(DISPLAY_CODE.KIND_REQUIRED),
          "",
        );
      },
    );

    /** Highlighting a blocking kind would invert what the colour means on the card and in the queue. */
    QUnit.test(
      "highlights Recommended and leaves blocking kinds plain",
      assert => {
        assert.strictEqual(
          formatter.formatKindState(DISPLAY_CODE.KIND_RECOMMENDED),
          "Information",
        );
        assert.strictEqual(
          formatter.formatKindState(DISPLAY_CODE.KIND_CONDITIONAL),
          "None",
        );
      },
    );

    /** A kind no code list holds must read as Required, the safe reading, never as a blank cell. */
    QUnit.test(
      "labels each kind and reads an unknown one as Required",
      assert => {
        const host = buildFormatterHost();

        assert.strictEqual(
          host.formatKindText(DISPLAY_CODE.KIND_CONDITIONAL),
          "kindConditional",
        );
        assert.strictEqual(
          host.formatKindText(DISPLAY_CODE.UNKNOWN),
          "kindRequired",
        );
      },
    );
  });

  QUnit.module("stage status", () => {
    /** An unknown code must look Not Started, not iconless. */
    QUnit.test(
      "gives In Progress its icon and reads an unknown status as Not Started",
      assert => {
        assert.strictEqual(
          formatter.formatStatusIcon(DISPLAY_CODE.STATUS_IN_PROGRESS),
          "sap-icon://process",
        );
        assert.strictEqual(
          formatter.formatStatusIcon(DISPLAY_CODE.UNKNOWN),
          "sap-icon://pending",
        );
      },
    );

    /** Started work is what the reader resumes first, so only it is highlighted. */
    QUnit.test(
      "highlights In Progress and leaves Not Started plain",
      assert => {
        assert.strictEqual(
          formatter.formatStatusState(DISPLAY_CODE.STATUS_IN_PROGRESS),
          "Information",
        );
        assert.strictEqual(
          formatter.formatStatusState(DISPLAY_CODE.STATUS_NOT_STARTED),
          "None",
        );
      },
    );

    /** The card and the queue share this label, so one code must read one way in both. */
    QUnit.test(
      "labels In Progress and reads anything else as Not Started",
      assert => {
        const host = buildFormatterHost();

        assert.strictEqual(
          host.formatStatusText(DISPLAY_CODE.STATUS_IN_PROGRESS),
          "statusInProgress",
        );
        assert.strictEqual(
          host.formatStatusText(DISPLAY_CODE.UNKNOWN),
          "statusNotStarted",
        );
      },
    );
  });

  QUnit.module("stage", () => {
    /** The queue's Stage column shows the name, so the card's Stage line must too, or one stage reads two ways on one page. */
    QUnit.test("names the stage and keeps its code beside the name", assert => {
      assert.strictEqual(
        buildFormatterHost().formatStageText(STAGE.NAME, STAGE.CODE),
        `nextActionStageText:${STAGE.NAME},${STAGE.CODE}`,
      );
    });
  });

  QUnit.module("tier", () => {
    /** The tier is the reason this stage is next; a wrong label sends the reader to fresh work over started work. */
    QUnit.test("names the reason each tier gives", assert => {
      const host = buildFormatterHost();

      assert.strictEqual(
        host.formatTierText(DISPLAY_CODE.TIER_RESUMING),
        "tierResuming",
      );
      assert.strictEqual(
        host.formatTierText(DISPLAY_CODE.TIER_FRESH),
        "tierFresh",
      );
    });

    /** No next action carries no tier; it must still read as a sentence, never as a blank status. */
    QUnit.test("reads a missing tier as optional work only", assert => {
      assert.strictEqual(
        buildFormatterHost().formatTierText(null),
        "tierOptionalOnly",
      );
    });
  });

  QUnit.module("health band", () => {
    /** The header renders the workspace band as computed; two bands sharing a label would hide a worsening. */
    QUnit.test("labels each of the three bands", assert => {
      const host = buildFormatterHost();

      assert.deepEqual(
        [
          host.formatHealthText(HEADER_CODE.HEALTHY),
          host.formatHealthText(HEADER_CODE.NEEDS_ATTENTION),
          host.formatHealthText(HEADER_CODE.STRUGGLING),
        ],
        ["healthHealthy", "healthNeedsAttention", "healthStruggling"],
      );
    });

    /** Struggling outranks Needs Attention outranks Healthy, and the colour must say so: error, warning, success. */
    QUnit.test("gives each band its semantic state", assert => {
      assert.deepEqual(
        [
          formatter.formatHealthState(HEADER_CODE.HEALTHY),
          formatter.formatHealthState(HEADER_CODE.NEEDS_ATTENTION),
          formatter.formatHealthState(HEADER_CODE.STRUGGLING),
        ],
        ["Success", "Warning", "Error"],
      );
    });

    /** The band must read without colour too, so each carries the design system's icon. */
    QUnit.test("gives each band its icon", assert => {
      assert.deepEqual(
        [
          formatter.formatHealthIcon(HEADER_CODE.HEALTHY),
          formatter.formatHealthIcon(HEADER_CODE.NEEDS_ATTENTION),
          formatter.formatHealthIcon(HEADER_CODE.STRUGGLING),
        ],
        ["sap-icon://sys-enter-2", "sap-icon://alert", "sap-icon://error"],
      );
    });

    /** The walk explains a band from the workspace down: each line indented by its depth, in walk order, target before detail. */
    QUnit.test("lays the reason walk out one indented line per item", assert => {
      assert.strictEqual(
        formatter.formatHealthReasons(
          HEALTH_REASONS.WALK.map(item => ({ ...item })),
        ),
        "Workspace — d0\n    Initiative — d1\n        Milestone — d2",
      );
    });

    /** Before the read delivers the walk the header must show nothing, not throw on a missing list. */
    QUnit.test("lays out no reasons before the walk is read", assert => {
      assert.strictEqual(formatter.formatHealthReasons(null), "");
    });
  });

  QUnit.module("sprint status", () => {
    /** Section one names the current sprint's status; Active and Complete must read as the two states they are. */
    QUnit.test("labels Active and Complete", assert => {
      const host = buildFormatterHost();

      assert.deepEqual(
        [
          host.formatInitiativeStatusText(HEADER_CODE.ACTIVE),
          host.formatInitiativeStatusText(HEADER_CODE.COMPLETE),
        ],
        ["initiativeStatusActive", "initiativeStatusComplete"],
      );
    });

    /** Active is work under way and Complete is done, so they take the information and success states and their icons. */
    QUnit.test("gives Active and Complete their state and icon", assert => {
      assert.deepEqual(
        [
          formatter.formatInitiativeStatusState(HEADER_CODE.ACTIVE),
          formatter.formatInitiativeStatusIcon(HEADER_CODE.ACTIVE),
          formatter.formatInitiativeStatusState(HEADER_CODE.COMPLETE),
          formatter.formatInitiativeStatusIcon(HEADER_CODE.COMPLETE),
        ],
        ["Information", "sap-icon://play", "Success", "sap-icon://accept"],
      );
    });

    /** With no Active sprint the section shows its empty state; a defaulted status would invent a sprint that is not running. */
    QUnit.test("invents no status when there is no current sprint", assert => {
      const text = buildFormatterHost().formatInitiativeStatusText(null);

      assert.notOk(
        ["initiativeStatusActive", "initiativeStatusComplete"].includes(text),
        `no status label is put on a missing sprint, got "${text}"`,
      );
      assert.strictEqual(formatter.formatInitiativeStatusState(null), "None");
      assert.strictEqual(formatter.formatInitiativeStatusIcon(null), "");
    });
  });

  QUnit.module("defect number", () => {
    /** The register must cite a defect the way the planner's log does. */
    QUnit.test("renders a number as D- and at least three digits", assert => {
      assert.deepEqual(
        [
          formatter.formatDefectNumber(DEFECT_NUMBER.FIRST),
          formatter.formatDefectNumber(DEFECT_NUMBER.TWO_DIGIT),
          formatter.formatDefectNumber(DEFECT_NUMBER.THREE_DIGIT),
          formatter.formatDefectNumber(DEFECT_NUMBER.FOUR_DIGIT),
        ],
        [...DEFECT_NUMBER.DISPLAY],
      );
    });

    /** No number shows blank, not a zero the sequence never issues. */
    QUnit.test("renders nothing for a missing number", assert => {
      assert.deepEqual(
        [
          formatter.formatDefectNumber(null),
          formatter.formatDefectNumber(undefined),
        ],
        ["", ""],
      );
    });
  });

  QUnit.module("defect severity", () => {
    /** Severity shows as words, never the stored code. */
    QUnit.test("labels each of the four severities", assert => {
      const host = buildFormatterHost();

      assert.deepEqual(
        [
          host.formatDefectSeverityText(DEFECT_CODE.CRITICAL),
          host.formatDefectSeverityText(DEFECT_CODE.HIGH),
          host.formatDefectSeverityText(DEFECT_CODE.MEDIUM),
          host.formatDefectSeverityText(DEFECT_CODE.LOW),
        ],
        [
          "defectSeverityCritical",
          "defectSeverityHigh",
          "defectSeverityMedium",
          "defectSeverityLow",
        ],
      );
    });

    /** One swapped tier would hide a blocking defect. */
    QUnit.test("gives each severity its semantic state", assert => {
      assert.deepEqual(
        [
          formatter.formatDefectSeverityState(DEFECT_CODE.CRITICAL),
          formatter.formatDefectSeverityState(DEFECT_CODE.HIGH),
          formatter.formatDefectSeverityState(DEFECT_CODE.MEDIUM),
          formatter.formatDefectSeverityState(DEFECT_CODE.LOW),
        ],
        ["Error", "Error", "Warning", "Warning"],
      );
    });

    /** Severity must read without colour too. */
    QUnit.test("gives each severity its tier's icon", assert => {
      assert.deepEqual(
        [
          formatter.formatDefectSeverityIcon(DEFECT_CODE.CRITICAL),
          formatter.formatDefectSeverityIcon(DEFECT_CODE.HIGH),
          formatter.formatDefectSeverityIcon(DEFECT_CODE.MEDIUM),
          formatter.formatDefectSeverityIcon(DEFECT_CODE.LOW),
        ],
        [
          "sap-icon://error",
          "sap-icon://error",
          "sap-icon://alert",
          "sap-icon://alert",
        ],
      );
    });

    /** An unknown severity must not borrow a tier it was never given. */
    QUnit.test("invents no tier for an unknown or missing severity", assert => {
      const host = buildFormatterHost();

      assert.deepEqual(
        [
          host.formatDefectSeverityText(DISPLAY_CODE.UNKNOWN),
          formatter.formatDefectSeverityState(DISPLAY_CODE.UNKNOWN),
          formatter.formatDefectSeverityIcon(DISPLAY_CODE.UNKNOWN),
          host.formatDefectSeverityText(null),
          formatter.formatDefectSeverityState(null),
          formatter.formatDefectSeverityIcon(null),
        ],
        ["", "None", "", "", "None", ""],
      );
    });
  });

  QUnit.module("defect status", () => {
    /** Status shows as words, never the stored code. */
    QUnit.test("labels Open and Closed", assert => {
      const host = buildFormatterHost();

      assert.deepEqual(
        [
          host.formatDefectStatusText(DEFECT_CODE.OPEN),
          host.formatDefectStatusText(DEFECT_CODE.CLOSED),
        ],
        ["defectStatusOpen", "defectStatusClosed"],
      );
    });

    /** Error or Warning on Open would read as a second severity. */
    QUnit.test("marks Open as information and leaves Closed neutral", assert => {
      assert.deepEqual(
        [
          formatter.formatDefectStatusState(DEFECT_CODE.OPEN),
          formatter.formatDefectStatusState(DEFECT_CODE.CLOSED),
        ],
        ["Information", "None"],
      );
    });

    /** Open and Closed must differ without colour. */
    QUnit.test("gives Open the in-process icon and Closed the decline icon", assert => {
      assert.deepEqual(
        [
          formatter.formatDefectStatusIcon(DEFECT_CODE.OPEN),
          formatter.formatDefectStatusIcon(DEFECT_CODE.CLOSED),
        ],
        ["sap-icon://status-in-process", "sap-icon://decline"],
      );
    });

    /** An unknown status must not read as Open or Closed. */
    QUnit.test("invents no status for an unknown or missing code", assert => {
      const host = buildFormatterHost();

      assert.deepEqual(
        [
          host.formatDefectStatusText(DISPLAY_CODE.UNKNOWN),
          formatter.formatDefectStatusState(null),
          formatter.formatDefectStatusIcon(null),
          host.formatDefectStatusText(null),
        ],
        ["", "None", "", ""],
      );
    });
  });

  QUnit.module("gate tile", () => {
    /** A run with failures is the gate failing; the tile's figure must turn red then and only then. */
    QUnit.test("colours a clean run good and a failing run as an error", assert => {
      assert.deepEqual(
        [
          formatter.formatGateValueColor(GATE_RUN.NONE_FAILED),
          formatter.formatGateValueColor(GATE_RUN.SOME_FAILED),
        ],
        ["Good", "Error"],
      );
    });

    /** The tile shows the latest run, which may be old; naming its sprint and run date is what keeps a stale run from reading as current. */
    QUnit.test("names the run's sprint and the date it ran", assert => {
      const executedOn = DateFormat.getDateInstance().format(
        new Date(GATE_RUN.EXECUTED_AT),
      );

      assert.strictEqual(
        buildFormatterHost().formatGateSubheader(
          GATE_RUN.INITIATIVE_NAME,
          GATE_RUN.EXECUTED_AT,
        ),
        `gateTileSubheader:${GATE_RUN.INITIATIVE_NAME},${executedOn}`,
      );
    });
  });

  QUnit.module("incomplete work", () => {
    /** Completing over open work warns rather than refuses, and the warning must name every story still open. */
    QUnit.test("names every story still holding open work", assert => {
      const text = buildFormatterHost().formatIncompleteWorkText([
        ...COMPLETION_RESULT.OPEN_STORIES,
      ]);

      assert.strictEqual(text.indexOf("incompleteWorkWarning:"), 0);
      assert.deepEqual(
        COMPLETION_RESULT.OPEN_STORIES.filter(story => !text.includes(story)),
        [],
        "every open story is named",
      );
    });
  });
});
