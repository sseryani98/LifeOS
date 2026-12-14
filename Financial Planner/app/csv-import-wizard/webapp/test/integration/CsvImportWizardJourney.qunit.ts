/// <reference types="qunit" />
import Opa5 from "sap/ui/test/Opa5";
import opaTest from "sap/ui/test/opaQunit";

import {
  JOURNEY_CARD,
  JOURNEY_CONTROL,
  JOURNEY_COUNT,
  JOURNEY_FILE,
  JOURNEY_FRAME,
  JOURNEY_LABEL,
  JOURNEY_LAPTOP_FRAME,
  JOURNEY_PATH,
  JOURNEY_ROW,
  JOURNEY_STEP,
} from "../data/constants";
import type { JourneyThen, JourneyWhen } from "../support/types";
import "./pages/CsvImportWizard";

Opa5.extendConfig({ autoWait: true, timeout: 60 });

QUnit.module("CSV Import Wizard — page contract and review");

/** The card table is the only way into an import; its columns must render as its LineItem declares, reached through the real shell. */
opaTest(
  "shows the card table with its declared columns",
  (given: Opa5, when: JourneyWhen, then: JourneyThen) => {
    when.onTheCsvImportWizardPage.seedJourneyCards();
    given.iStartMyAppInAFrame(JOURNEY_FRAME);

    then.onTheCsvImportWizardPage.checkTableColumns(
      JOURNEY_CONTROL.CARD_TABLE,
      JOURNEY_LABEL.CARD_COLUMNS,
    );
    then.onTheCsvImportWizardPage.checkCardImportState(
      JOURNEY_CARD.AMEX_MAIN_HOLDER,
      JOURNEY_LABEL.NO_IMPORT,
    );
  },
);

/** Parse & Review starts a server session, so it must wait for both a picked card and a read file. */
opaTest(
  "enables Parse & Review only once a card is selected and a file is read",
  (_given: Opa5, when: JourneyWhen, then: JourneyThen) => {
    then.onTheCsvImportWizardPage.checkButtonEnabled(
      JOURNEY_CONTROL.PARSE_REVIEW,
      false,
    );

    when.onTheCsvImportWizardPage.selectCardRow(JOURNEY_CARD.AMEX_MAIN_HOLDER);
    then.onTheCsvImportWizardPage.checkButtonEnabled(
      JOURNEY_CONTROL.PARSE_REVIEW,
      false,
    );

    when.onTheCsvImportWizardPage.addUploadFile(
      JOURNEY_FILE.AMEX.name,
      JOURNEY_FILE.AMEX.content,
    );
    then.onTheCsvImportWizardPage.checkFileNames(JOURNEY_FILE.AMEX.name);
    then.onTheCsvImportWizardPage.checkButtonEnabled(
      JOURNEY_CONTROL.PARSE_REVIEW,
      true,
    );
  },
);

/** The review reads every count from the session the server built, so the badges and totals prove the page is bound to it. */
opaTest(
  "opens the review on the parsed file with the session's counts",
  (_given: Opa5, when: JourneyWhen, then: JourneyThen) => {
    when.onTheCsvImportWizardPage.runPageButton(JOURNEY_CONTROL.PARSE_REVIEW);

    then.onTheCsvImportWizardPage.checkWizardProgress(JOURNEY_STEP.REVIEW);
    then.onTheCsvImportWizardPage.checkTabCount(
      JOURNEY_CONTROL.NEW_TAB,
      JOURNEY_COUNT.PARSED.NEW,
    );
    then.onTheCsvImportWizardPage.checkTabCount(
      JOURNEY_CONTROL.DUPLICATE_TAB,
      JOURNEY_COUNT.PARSED.DUPLICATE,
    );
    then.onTheCsvImportWizardPage.checkTabCount(
      JOURNEY_CONTROL.EXCLUDED_TAB,
      JOURNEY_COUNT.PARSED.EXCLUDED,
    );
    then.onTheCsvImportWizardPage.checkReviewProgress({
      CLEARED: JOURNEY_COUNT.PARSED.CLEARED,
      NEW: JOURNEY_COUNT.PARSED.NEW,
      CLEARED_AMOUNT: JOURNEY_COUNT.PARSED.CLEARED_AMOUNT,
      PERCENT: JOURNEY_COUNT.PARSED.PERCENT,
    });
  },
);

/** A card with a supplementary card and a cardmember column needs the Card column; its choices are that card family, told apart by cardholder. */
opaTest(
  "shows the Card column listing the card and its supplementary card by cardholder",
  (_given: Opa5, _when: JourneyWhen, then: JourneyThen) => {
    then.onTheCsvImportWizardPage.checkTableColumns(
      JOURNEY_CONTROL.NEW_TABLE,
      JOURNEY_LABEL.NEW_COLUMNS,
    );
    then.onTheCsvImportWizardPage.checkRowCardOptions(
      JOURNEY_ROW.SUPPLEMENTARY,
      JOURNEY_CARD.AMEX_SUPP_ID,
      JOURNEY_CARD.AMEX_ATTRIBUTION_IDS,
    );
    then.onTheCsvImportWizardPage.checkRowCardHolders(
      JOURNEY_ROW.SUPPLEMENTARY,
      JOURNEY_CARD.AMEX_HOLDER_BY_ID,
    );
  },
);

/** Identical descriptions are reviewed together; the New table must cluster them and carry its count, search and personalization. */
opaTest(
  "groups the New rows by description under a counted, searchable title",
  (_given: Opa5, _when: JourneyWhen, then: JourneyThen) => {
    then.onTheCsvImportWizardPage.checkReviewTableTools(
      JOURNEY_CONTROL.NEW_TABLE,
      JOURNEY_LABEL.NEW_TABLE_TITLE,
    );
    then.onTheCsvImportWizardPage.checkNewRowsGrouped(
      JOURNEY_ROW.AMAZON_DESCRIPTION,
    );
  },
);

/** Potential duplicates are judged side by side; the columns must pair each CSV value with the existing one before the decision. */
opaTest(
  "shows the Potential Duplicates and Excluded tables with their declared columns",
  (_given: Opa5, when: JourneyWhen, then: JourneyThen) => {
    when.onTheCsvImportWizardPage.openReviewTab(JOURNEY_CONTROL.DUPLICATE_TAB);
    then.onTheCsvImportWizardPage.checkTableColumns(
      JOURNEY_CONTROL.DUPLICATE_TABLE,
      JOURNEY_LABEL.DUPLICATE_COLUMNS,
    );

    when.onTheCsvImportWizardPage.openReviewTab(JOURNEY_CONTROL.EXCLUDED_TAB);
    then.onTheCsvImportWizardPage.checkTableColumns(
      JOURNEY_CONTROL.EXCLUDED_TABLE,
      JOURNEY_LABEL.EXCLUDED_COLUMNS,
    );

    when.onTheCsvImportWizardPage.openReviewTab(JOURNEY_CONTROL.NEW_TAB);
  },
);

/** The page refuses a one-row Apply itself; with two rows the later row must take the first row's categorization. */
opaTest(
  "applies the first selected row's categorization to the others, refusing a single row",
  (_given: Opa5, when: JourneyWhen, then: JourneyThen) => {
    when.onTheCsvImportWizardPage.selectNewRow(JOURNEY_ROW.SUPPLEMENTARY);
    when.onTheCsvImportWizardPage.runNewTableAction(
      JOURNEY_LABEL.APPLY_SELECTED,
    );
    then.onTheCsvImportWizardPage.checkMessageBoxShown(
      JOURNEY_LABEL.SELECT_TWO,
    );
    when.onTheCsvImportWizardPage.closeMessageBox(JOURNEY_LABEL.SELECT_TWO);

    when.onTheCsvImportWizardPage.selectNewRow(JOURNEY_ROW.PADEL);
    when.onTheCsvImportWizardPage.runNewTableAction(
      JOURNEY_LABEL.APPLY_SELECTED,
    );

    then.onTheCsvImportWizardPage.checkRowValue(
      JOURNEY_ROW.SUPPLEMENTARY,
      JOURNEY_PATH.VENDOR,
      JOURNEY_ROW.SUGGESTED_VENDOR,
    );
  },
);

/** A Purchase Type cannot exist without its category, so its create dialog must ask for one and refuse a bare name. */
opaTest(
  "asks a new purchase type for its category and refuses it without one",
  (_given: Opa5, when: JourneyWhen, then: JourneyThen) => {
    when.onTheCsvImportWizardPage.runNewTableAction(
      JOURNEY_LABEL.NEW_PURCHASE_TYPE,
    );
    then.onTheCsvImportWizardPage.checkCreateDialog(
      JOURNEY_LABEL.NEW_PURCHASE_TYPE_TITLE,
      true,
    );

    when.onTheCsvImportWizardPage.writeDialogName(
      JOURNEY_LABEL.NEW_PURCHASE_TYPE_NAME,
    );
    when.onTheCsvImportWizardPage.runDialogButton(
      JOURNEY_CONTROL.CREATE_CONFIRM,
    );
    then.onTheCsvImportWizardPage.checkMessageBoxShown(
      JOURNEY_LABEL.NAME_REQUIRED,
    );
    when.onTheCsvImportWizardPage.closeMessageBox(JOURNEY_LABEL.NAME_REQUIRED);

    when.onTheCsvImportWizardPage.runDialogButton(
      JOURNEY_CONTROL.CREATE_CANCEL,
    );
    then.onTheCsvImportWizardPage.checkDialogClosed(
      JOURNEY_CONTROL.CREATE_DIALOG,
    );
  },
);

/** A vendor made on the fly must reach every row's Vendor choices without leaving the review. */
opaTest(
  "creates a vendor from the New table and offers it on the rows",
  (_given: Opa5, when: JourneyWhen, then: JourneyThen) => {
    when.onTheCsvImportWizardPage.runNewTableAction(JOURNEY_LABEL.NEW_VENDOR);
    then.onTheCsvImportWizardPage.checkCreateDialog(
      JOURNEY_LABEL.NEW_VENDOR_TITLE,
      false,
    );

    when.onTheCsvImportWizardPage.writeDialogName(
      JOURNEY_LABEL.NEW_VENDOR_NAME,
    );
    when.onTheCsvImportWizardPage.runDialogButton(
      JOURNEY_CONTROL.CREATE_CONFIRM,
    );
    then.onTheCsvImportWizardPage.checkDialogClosed(
      JOURNEY_CONTROL.CREATE_DIALOG,
    );

    then.onTheCsvImportWizardPage.checkRowVendorOffered(
      JOURNEY_ROW.AMAZON_FIRST,
      JOURNEY_LABEL.NEW_VENDOR_NAME,
    );
  },
);

/** Save imports only cleared rows; with none cleared the server's refusal must reach the user, and the counts must say why. */
opaTest(
  "refuses to save while no row is cleared",
  (_given: Opa5, when: JourneyWhen, then: JourneyThen) => {
    when.onTheCsvImportWizardPage.runPageButton(JOURNEY_CONTROL.CONTINUE);
    then.onTheCsvImportWizardPage.checkWizardProgress(JOURNEY_STEP.CONFIRM);
    then.onTheCsvImportWizardPage.checkConfirmCounts(
      JOURNEY_COUNT.CONFIRM_EMPTY,
    );

    when.onTheCsvImportWizardPage.runPageButton(JOURNEY_CONTROL.SAVE_IMPORT);
    then.onTheCsvImportWizardPage.checkMessageBoxShown(
      JOURNEY_LABEL.NO_ROWS_TO_SAVE,
    );
    when.onTheCsvImportWizardPage.closeMessageBox(
      JOURNEY_LABEL.NO_ROWS_TO_SAVE,
    );
  },
);

/** Clearing a row moves the cleared count, total and bar through side effects alone, and locks the row's editors. */
opaTest(
  "clears a row and moves the cleared counts without a reload",
  (_given: Opa5, when: JourneyWhen, then: JourneyThen) => {
    when.onTheCsvImportWizardPage.runRowAction(
      JOURNEY_ROW.SUPPLEMENTARY,
      JOURNEY_LABEL.CLEAR,
    );

    then.onTheCsvImportWizardPage.checkReviewProgress({
      CLEARED: JOURNEY_COUNT.CLEARED_ONE.CLEARED,
      NEW: JOURNEY_COUNT.CLEARED_ONE.NEW,
      CLEARED_AMOUNT: JOURNEY_COUNT.CLEARED_ONE.CLEARED_AMOUNT,
      PERCENT: JOURNEY_COUNT.CLEARED_ONE.PERCENT,
    });
    then.onTheCsvImportWizardPage.checkRowEditable(
      JOURNEY_ROW.SUPPLEMENTARY,
      JOURNEY_PATH.DESCRIPTION,
      false,
    );
  },
);

/** Clear fills each same-description row that has no values on the server; the fill must show without a reload, outlive one, and Undo must take it back. */
opaTest(
  "fills the matching row on Clear, keeps it after a reload and Resume, and reverts it on Undo",
  (given: Opa5, when: JourneyWhen, then: JourneyThen) => {
    when.onTheCsvImportWizardPage.writeRowValue(
      JOURNEY_ROW.AMAZON_FIRST,
      JOURNEY_PATH.VENDOR,
      JOURNEY_ROW.PROPAGATED_VENDOR,
    );
    when.onTheCsvImportWizardPage.writeRowValue(
      JOURNEY_ROW.AMAZON_FIRST,
      JOURNEY_PATH.PURCHASE_TYPE,
      JOURNEY_ROW.PROPAGATED_PURCHASE_TYPE,
    );
    when.onTheCsvImportWizardPage.runRowAction(
      JOURNEY_ROW.AMAZON_FIRST,
      JOURNEY_LABEL.CLEAR,
    );
    then.onTheCsvImportWizardPage.checkRowValue(
      JOURNEY_ROW.AMAZON_SECOND,
      JOURNEY_PATH.VENDOR,
      JOURNEY_ROW.PROPAGATED_VENDOR,
    );
    then.onTheCsvImportWizardPage.checkRowValue(
      JOURNEY_ROW.AMAZON_SECOND,
      JOURNEY_PATH.PURCHASE_TYPE,
      JOURNEY_ROW.PROPAGATED_PURCHASE_TYPE,
    );
    then.onTheCsvImportWizardPage.checkReviewProgress({
      CLEARED: JOURNEY_COUNT.CLEARED_TWO.CLEARED,
      NEW: JOURNEY_COUNT.CLEARED_TWO.NEW,
      CLEARED_AMOUNT: JOURNEY_COUNT.CLEARED_TWO.CLEARED_AMOUNT,
      PERCENT: JOURNEY_COUNT.CLEARED_TWO.PERCENT,
    });
    then.iTeardownMyAppFrame();

    given.iStartMyAppInAFrame(JOURNEY_FRAME);
    when.onTheCsvImportWizardPage.selectCardRow(JOURNEY_CARD.AMEX_MAIN_HOLDER);
    then.onTheCsvImportWizardPage.checkResumeDialogOpen(
      JOURNEY_LABEL.RESUME_TITLE,
    );
    when.onTheCsvImportWizardPage.runDialogButton(JOURNEY_CONTROL.RESUME);
    then.onTheCsvImportWizardPage.checkRowEditable(
      JOURNEY_ROW.AMAZON_FIRST,
      JOURNEY_PATH.VENDOR,
      false,
    );
    then.onTheCsvImportWizardPage.checkRowValue(
      JOURNEY_ROW.AMAZON_SECOND,
      JOURNEY_PATH.VENDOR,
      JOURNEY_ROW.PROPAGATED_VENDOR,
    );

    when.onTheCsvImportWizardPage.runRowAction(
      JOURNEY_ROW.AMAZON_FIRST,
      JOURNEY_LABEL.UNDO_CLEAR,
    );
    then.onTheCsvImportWizardPage.checkRowValue(
      JOURNEY_ROW.AMAZON_SECOND,
      JOURNEY_PATH.VENDOR,
      JOURNEY_ROW.NO_VALUE,
    );
    then.onTheCsvImportWizardPage.checkRowValue(
      JOURNEY_ROW.AMAZON_SECOND,
      JOURNEY_PATH.PURCHASE_TYPE,
      JOURNEY_ROW.NO_VALUE,
    );
    then.onTheCsvImportWizardPage.checkRowEditable(
      JOURNEY_ROW.AMAZON_FIRST,
      JOURNEY_PATH.VENDOR,
      true,
    );
    then.onTheCsvImportWizardPage.checkReviewProgress({
      CLEARED: JOURNEY_COUNT.CLEARED_ONE.CLEARED,
      NEW: JOURNEY_COUNT.CLEARED_ONE.NEW,
      CLEARED_AMOUNT: JOURNEY_COUNT.CLEARED_ONE.CLEARED_AMOUNT,
      PERCENT: JOURNEY_COUNT.CLEARED_ONE.PERCENT,
    });
  },
);

/** A description edit re-runs the suggestion on the server; the new vendor must show at once, and a value the user set must survive. */
opaTest(
  "re-suggests the vendor after a description edit, keeping the user's purchase type",
  (_given: Opa5, when: JourneyWhen, then: JourneyThen) => {
    when.onTheCsvImportWizardPage.writeRowValue(
      JOURNEY_ROW.AMAZON_SECOND,
      JOURNEY_PATH.PURCHASE_TYPE,
      JOURNEY_ROW.CHOSEN_PURCHASE_TYPE,
    );
    when.onTheCsvImportWizardPage.writeRowValue(
      JOURNEY_ROW.AMAZON_SECOND,
      JOURNEY_PATH.DESCRIPTION,
      JOURNEY_ROW.EDITED_DESCRIPTION,
    );

    then.onTheCsvImportWizardPage.checkRowValue(
      JOURNEY_ROW.AMAZON_SECOND,
      JOURNEY_PATH.VENDOR,
      JOURNEY_ROW.SUGGESTED_VENDOR,
    );
    then.onTheCsvImportWizardPage.checkRowValue(
      JOURNEY_ROW.AMAZON_SECOND,
      JOURNEY_PATH.PURCHASE_TYPE,
      JOURNEY_ROW.CHOSEN_PURCHASE_TYPE,
    );
  },
);

/** An open import outlives the page: after a reload the card must read In Progress and Resume must reopen the step it was left on. */
opaTest(
  "resumes the open import after a reload at the step it was left on",
  (given: Opa5, when: JourneyWhen, then: JourneyThen) => {
    when.onTheCsvImportWizardPage.runPageButton(JOURNEY_CONTROL.CONTINUE);
    then.onTheCsvImportWizardPage.checkConfirmCounts(JOURNEY_COUNT.CONFIRM_ONE);
    then.iTeardownMyAppFrame();

    given.iStartMyAppInAFrame(JOURNEY_FRAME);
    then.onTheCsvImportWizardPage.checkCardImportState(
      JOURNEY_CARD.AMEX_MAIN_HOLDER,
      JOURNEY_LABEL.IN_PROGRESS,
    );

    when.onTheCsvImportWizardPage.selectCardRow(JOURNEY_CARD.AMEX_MAIN_HOLDER);
    then.onTheCsvImportWizardPage.checkResumeDialogOpen(
      JOURNEY_LABEL.RESUME_TITLE,
    );
    when.onTheCsvImportWizardPage.runDialogButton(JOURNEY_CONTROL.RESUME);

    then.onTheCsvImportWizardPage.checkWizardProgress(JOURNEY_STEP.CONFIRM);
    then.onTheCsvImportWizardPage.checkConfirmCounts(JOURNEY_COUNT.CONFIRM_ONE);
  },
);

/** A row that failed to parse is rescued by correcting its cell; Move to New must re-decode the stored correction and land the row in New. */
opaTest(
  "moves an Excluded row to New once its failed value is corrected",
  (_given: Opa5, when: JourneyWhen, then: JourneyThen) => {
    when.onTheCsvImportWizardPage.openReviewTab(JOURNEY_CONTROL.EXCLUDED_TAB);
    when.onTheCsvImportWizardPage.writeExcludedCorrection(
      JOURNEY_ROW.BROKEN_DESCRIPTION,
      JOURNEY_PATH.CORRECTED_VALUE,
      JOURNEY_ROW.CORRECTED_DATE,
    );
    when.onTheCsvImportWizardPage.runExcludedRowAction(
      JOURNEY_ROW.BROKEN_DESCRIPTION,
      JOURNEY_LABEL.MOVE_TO_NEW,
    );

    then.onTheCsvImportWizardPage.checkTabCount(
      JOURNEY_CONTROL.EXCLUDED_TAB,
      JOURNEY_COUNT.CORRECTED.EXCLUDED,
    );
    then.onTheCsvImportWizardPage.checkTabCount(
      JOURNEY_CONTROL.NEW_TAB,
      JOURNEY_COUNT.CORRECTED.NEW,
    );
    when.onTheCsvImportWizardPage.openReviewTab(JOURNEY_CONTROL.NEW_TAB);
    then.onTheCsvImportWizardPage.checkRowValue(
      JOURNEY_ROW.BROKEN,
      JOURNEY_PATH.DESCRIPTION,
      JOURNEY_ROW.BROKEN_DESCRIPTION,
    );
    then.onTheCsvImportWizardPage.checkConfirmCounts(
      JOURNEY_COUNT.CONFIRM_CORRECTED,
    );
  },
);

/** Discard deletes the session, so the card must read free again and Step 1 must stay usable. */
opaTest(
  "discards the open import and frees the card",
  (_given: Opa5, when: JourneyWhen, then: JourneyThen) => {
    when.onTheCsvImportWizardPage.selectCardRow(JOURNEY_CARD.AMEX_SUPP_HOLDER);
    when.onTheCsvImportWizardPage.selectCardRow(JOURNEY_CARD.AMEX_MAIN_HOLDER);
    then.onTheCsvImportWizardPage.checkResumeDialogOpen(
      JOURNEY_LABEL.RESUME_TITLE,
    );
    when.onTheCsvImportWizardPage.runDialogButton(JOURNEY_CONTROL.DISCARD);

    then.onTheCsvImportWizardPage.checkDialogClosed(
      JOURNEY_CONTROL.RESUME_DIALOG,
    );
    then.onTheCsvImportWizardPage.checkCardImportState(
      JOURNEY_CARD.AMEX_MAIN_HOLDER,
      JOURNEY_LABEL.NO_IMPORT,
    );
  },
);

/** A card with no supplementary card has no one to attribute a row to, so its review must leave the Card column out. */
opaTest(
  "hides the Card column for a dropped file on a card without supplementary cards",
  (_given: Opa5, when: JourneyWhen, then: JourneyThen) => {
    when.onTheCsvImportWizardPage.selectCardRow(JOURNEY_CARD.SCOTIA_HOLDER);
    when.onTheCsvImportWizardPage.addDroppedFile(
      JOURNEY_FILE.SCOTIA.name,
      JOURNEY_FILE.SCOTIA.content,
    );
    then.onTheCsvImportWizardPage.checkButtonEnabled(
      JOURNEY_CONTROL.PARSE_REVIEW,
      true,
    );
    when.onTheCsvImportWizardPage.runPageButton(JOURNEY_CONTROL.PARSE_REVIEW);

    then.onTheCsvImportWizardPage.checkWizardProgress(JOURNEY_STEP.REVIEW);
    then.onTheCsvImportWizardPage.checkTableColumns(
      JOURNEY_CONTROL.NEW_TABLE,
      JOURNEY_LABEL.NEW_COLUMNS.filter(
        header => header !== JOURNEY_LABEL.CARD_COLUMN,
      ),
    );

    then.iTeardownMyAppFrame();
  },
);

/** Row actions are inline in the table, never hidden: on a laptop the high-importance columns and each row's Clear stay in the row. */
opaTest(
  "keeps the New high-importance columns and each row's Clear in the row on a laptop screen",
  (given: Opa5, when: JourneyWhen, then: JourneyThen) => {
    given.iStartMyAppInAFrame(JOURNEY_LAPTOP_FRAME);
    when.onTheCsvImportWizardPage.selectCardRow(JOURNEY_CARD.AMEX_MAIN_HOLDER);
    when.onTheCsvImportWizardPage.addUploadFile(
      JOURNEY_FILE.AMEX.name,
      JOURNEY_FILE.AMEX.content,
    );
    when.onTheCsvImportWizardPage.runPageButton(JOURNEY_CONTROL.PARSE_REVIEW);
    then.onTheCsvImportWizardPage.checkWizardProgress(JOURNEY_STEP.REVIEW);

    then.onTheCsvImportWizardPage.checkColumnsKeptInRow(
      JOURNEY_CONTROL.NEW_TABLE,
      JOURNEY_LABEL.NEW_HIGH_COLUMNS,
    );
    then.onTheCsvImportWizardPage.checkRowActionShown(
      JOURNEY_CONTROL.NEW_TABLE,
      JOURNEY_LABEL.CLEAR,
    );
  },
);

/** A potential duplicate is decided from its own row, so its CSV values, decision and actions must stay in the row on a laptop. */
opaTest(
  "keeps the Potential Duplicates high-importance columns in the row on a laptop screen",
  (_given: Opa5, when: JourneyWhen, then: JourneyThen) => {
    when.onTheCsvImportWizardPage.openReviewTab(JOURNEY_CONTROL.DUPLICATE_TAB);
    then.onTheCsvImportWizardPage.checkColumnsKeptInRow(
      JOURNEY_CONTROL.DUPLICATE_TABLE,
      JOURNEY_LABEL.DUPLICATE_HIGH_COLUMNS,
    );

    then.iTeardownMyAppFrame();
  },
);
