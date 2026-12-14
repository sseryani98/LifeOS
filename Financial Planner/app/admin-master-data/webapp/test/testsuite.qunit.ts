import type { SuiteConfiguration } from "sap/ui/test/starter/config";

// UI5 loads from the CDN (app/index.html), so the app and shared namespaces are
// mapped here the way index.html maps them for the shell.
export default {
  name: "QUnit test suite for the Admin Master Data app",
  defaults: {
    page: "ui5://test-resources/com/financialplanner/adminmasterdata/Test.qunit.html?testsuite={suite}&test={name}",
    qunit: { version: 2 },
    sinon: { version: false },
    ui5: { theme: "sap_horizon" },
    loader: {
      paths: {
        "com/financialplanner/adminmasterdata": "../",
        "com/financialplanner/shared": "/shared/",
        "com/lifeos/shared": "/lifeos-shared/",
      },
    },
  },
  tests: {
    "integration/LookupsJourney": {
      title: "Journey for the Admin Lookups lists",
    },
  },
} satisfies SuiteConfiguration;
