/// <reference types="qunit" />
import Opa5 from "sap/ui/test/Opa5";
import opaTest from "sap/ui/test/opaQunit";

import { REDEMPTION_TYPES, VIEW_ONLY_LOOKUPS } from "../data/constants";
import type { JourneyThen } from "../support/types";
import "./pages/LookupsList";

Opa5.extendConfig({ autoWait: true, timeout: 60 });

QUnit.module("Admin Lookups — list contract");

/** A lookup already routed must render through the shell, or a failure below says nothing about routing. */
opaTest(
  "shows the Redemption Types list with its declared columns",
  (given: Opa5, _when: Opa5, then: JourneyThen) => {
    given.iStartMyAppInAFrame({
      source: REDEMPTION_TYPES.shellRoute,
      autoWait: true,
      timeout: 120,
    });

    then.onTheLookupsList.checkTableColumns(REDEMPTION_TYPES);
    then.onTheLookupsList.checkSeededRow(REDEMPTION_TYPES);
    then.iTeardownMyAppFrame();
  },
);

/** The spec puts Alert Types in the admin Lookups, view-only; an unrouted list left its seed unreachable. */
opaTest(
  "shows the Alert Types list read-only with its declared columns",
  (given: Opa5, _when: Opa5, then: JourneyThen) => {
    given.iStartMyAppInAFrame({
      source: VIEW_ONLY_LOOKUPS.ALERT_TYPES.shellRoute,
      autoWait: true,
      timeout: 120,
    });

    then.onTheLookupsList.checkTableColumns(VIEW_ONLY_LOOKUPS.ALERT_TYPES);
    then.onTheLookupsList.checkSeededRow(VIEW_ONLY_LOOKUPS.ALERT_TYPES);
    then.onTheLookupsList.checkNoCreateAction(VIEW_ONLY_LOOKUPS.ALERT_TYPES);
    then.iTeardownMyAppFrame();
  },
);

/** The spec puts Alert Severity in the admin Lookups, view-only; an unrouted list left its seed unreachable. */
opaTest(
  "shows the Alert Severities list read-only with its declared columns",
  (given: Opa5, _when: Opa5, then: JourneyThen) => {
    given.iStartMyAppInAFrame({
      source: VIEW_ONLY_LOOKUPS.ALERT_SEVERITIES.shellRoute,
      autoWait: true,
      timeout: 120,
    });

    then.onTheLookupsList.checkTableColumns(VIEW_ONLY_LOOKUPS.ALERT_SEVERITIES);
    then.onTheLookupsList.checkSeededRow(VIEW_ONLY_LOOKUPS.ALERT_SEVERITIES);
    then.onTheLookupsList.checkNoCreateAction(
      VIEW_ONLY_LOOKUPS.ALERT_SEVERITIES,
    );
    then.iTeardownMyAppFrame();
  },
);

/** The spec puts Pattern Sources in the admin Lookups, view-only; an unrouted list left its seed unreachable. */
opaTest(
  "shows the Pattern Sources list read-only with its declared columns",
  (given: Opa5, _when: Opa5, then: JourneyThen) => {
    given.iStartMyAppInAFrame({
      source: VIEW_ONLY_LOOKUPS.PATTERN_SOURCES.shellRoute,
      autoWait: true,
      timeout: 120,
    });

    then.onTheLookupsList.checkTableColumns(VIEW_ONLY_LOOKUPS.PATTERN_SOURCES);
    then.onTheLookupsList.checkSeededRow(VIEW_ONLY_LOOKUPS.PATTERN_SOURCES);
    then.onTheLookupsList.checkNoCreateAction(
      VIEW_ONLY_LOOKUPS.PATTERN_SOURCES,
    );
    then.iTeardownMyAppFrame();
  },
);

/** The spec puts Confidence Levels in the admin Lookups, view-only; an unrouted list left its seed unreachable. */
opaTest(
  "shows the Confidence Levels list read-only with its declared columns",
  (given: Opa5, _when: Opa5, then: JourneyThen) => {
    given.iStartMyAppInAFrame({
      source: VIEW_ONLY_LOOKUPS.CONFIDENCE_LEVELS.shellRoute,
      autoWait: true,
      timeout: 120,
    });

    then.onTheLookupsList.checkTableColumns(
      VIEW_ONLY_LOOKUPS.CONFIDENCE_LEVELS,
    );
    then.onTheLookupsList.checkSeededRow(VIEW_ONLY_LOOKUPS.CONFIDENCE_LEVELS);
    then.onTheLookupsList.checkNoCreateAction(
      VIEW_ONLY_LOOKUPS.CONFIDENCE_LEVELS,
    );
    then.iTeardownMyAppFrame();
  },
);
