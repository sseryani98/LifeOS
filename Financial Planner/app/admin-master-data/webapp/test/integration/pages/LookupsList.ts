// Plain OPA5, not sap.fe.test: every planner journey boots through the shell,
// which no sap.fe.test ListReport page object can reach.

import type Button from "sap/m/Button";
import type Table from "sap/m/Table";
import type UI5Element from "sap/ui/core/Element";
import type MdcTable from "sap/ui/mdc/Table";
import type ManagedObject from "sap/ui/base/ManagedObject";
import Opa5 from "sap/ui/test/Opa5";
import { buildControlWait } from "com/financialplanner/shared/test/support/opaWaitFor";

import { JOURNEY_PAGE } from "../../data/constants";
import type { LookupList } from "../../support/types";

/**
 * Reads the column headers the FE table renders, in order.
 * @param table the FE table
 * @returns the headers
 */
const readColumnHeaders = (table: MdcTable): string[] =>
  table.getColumns().map(column => column.getHeader());

/**
 * Lists the row names the inner responsive table shows.
 * @param table the FE table
 * @returns each row's name
 */
const readRowNames = (table: MdcTable): unknown[] =>
  (table as unknown as { _oTable: Table })._oTable
    .getItems()
    .map(item => item.getBindingContext()?.getProperty("name"));

/**
 * Finds the visible Create buttons FE rendered on the table's toolbar.
 * @param table the FE table
 * @returns the visible Create buttons
 */
const findVisibleCreateActions = (table: MdcTable): ManagedObject[] =>
  table.findAggregatedObjects(
    true,
    control =>
      control.getId().endsWith(JOURNEY_PAGE.CREATE_ACTION_SUFFIX) &&
      (control as Button).getVisible(),
  );

Opa5.createPageObjects({
  onTheLookupsList: {
    assertions: {
      checkTableColumns(this: Opa5, list: LookupList): void {
        this.waitFor(
          buildControlWait(
            {
              id: list.tableId,
              check: (control: UI5Element) =>
                readColumnHeaders(control as MdcTable).length ===
                list.columns.length,
              errorMessage: `The ${list.shellRoute} list did not render its table`,
            },
            (control: UI5Element) => {
              Opa5.assert.deepEqual(
                readColumnHeaders(control as MdcTable),
                [...list.columns],
                `The ${list.shellRoute} list shows its declared columns`,
              );
            },
          ),
        );
      },
      checkSeededRow(this: Opa5, list: LookupList): void {
        this.waitFor(
          buildControlWait(
            {
              id: list.tableId,
              check: (control: UI5Element) =>
                readRowNames(control as MdcTable).includes(list.seededName),
              errorMessage: `No "${list.seededName}" row on the ${list.shellRoute} list`,
            },
            () => {
              Opa5.assert.ok(
                true,
                `The ${list.shellRoute} list shows "${list.seededName}"`,
              );
            },
          ),
        );
      },
      checkNoCreateAction(this: Opa5, list: LookupList): void {
        this.waitFor(
          buildControlWait(
            {
              id: list.tableId,
              errorMessage: `The ${list.shellRoute} list did not render its table`,
            },
            (control: UI5Element) => {
              Opa5.assert.strictEqual(
                findVisibleCreateActions(control as MdcTable).length,
                0,
                `The ${list.shellRoute} list offers no Create`,
              );
            },
          ),
        );
      },
    },
  },
});
