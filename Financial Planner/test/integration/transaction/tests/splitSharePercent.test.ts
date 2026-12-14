// My Share as a 0–100 percent, read off the served TransactionService: the
// object page renders it by annotation with a % unit, first in its section,
// and every surface the share crosses declares the same two-decimal percent.

import cds from "@sap/cds";

import { METADATA_TARGET } from "../data/transaction.js";
import {
  SHARE_PERCENT_DECIMAL,
  SHARE_PERCENT_SURFACE,
} from "../data/splitSharePercent.js";
import {
  readSharePercentDeclarations,
  readSplitSectionFieldPaths,
} from "../support/splitSharePercent.js";
import { readAnnotationBlock } from "../support/transaction.js";

const { GET, expect } = cds.test("serve", "--with-mocks", "--in-memory");

describe("My Share as a percent on TransactionService", () => {
  /** The object page renders My Share from the annotation alone; without the unit the page shows a bare "20.00" the user reads as dollars beside a CAD amount. */
  it("declares My Share a percent", async () => {
    const block = await readAnnotationBlock(GET, METADATA_TARGET.MY_SHARE_PCT);

    expect(block).to.include('Term="Measures.Unit" String="%"');
  });

  /** The page already shows the unit beside the value, so a label that still says "(%)" shows the percent sign twice. */
  it("labels My Share without a unit suffix", async () => {
    const block = await readAnnotationBlock(GET, METADATA_TARGET.MY_SHARE_PCT);

    expect(block).to.include('Term="Common.Label" String="My Share"');
  });

  /** The hand-built custom field is gone, so the Split section shows My Share only if the form lists it, and leads with it as the Split dialog does. */
  it("opens the Split section's form with My Share", () => {
    const paths = readSplitSectionFieldPaths();

    expect(paths[0]).to.equal(SHARE_PERCENT_SURFACE.PROPERTY);
    expect(
      paths.filter(path => path === SHARE_PERCENT_SURFACE.PROPERTY),
    ).to.have.length(1);
  });

  /** A surface left at the old 0–1 fraction scale refuses 20 outright or hands a client a fraction it would multiply by 100 again. */
  it("declares My Share a two-decimal percent wherever the share travels", () => {
    const declarations = readSharePercentDeclarations();

    expect(declarations).to.deep.equal({
      splitProperty: SHARE_PERCENT_DECIMAL,
      actionParameter: SHARE_PERCENT_DECIMAL,
      splitResult: SHARE_PERCENT_DECIMAL,
      splitSuggestion: SHARE_PERCENT_DECIMAL,
    });
  });
});
