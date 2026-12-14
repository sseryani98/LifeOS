import type Opa5 from "sap/ui/test/Opa5";

export interface LookupList {
  shellRoute: string;
  tableId: string;
  columns: readonly string[];
  seededName: string;
}

export interface LookupsListAssertions {
  checkTableColumns(list: LookupList): void;
  checkSeededRow(list: LookupList): void;
  checkNoCreateAction(list: LookupList): void;
}

export interface JourneyThen extends Opa5 {
  onTheLookupsList: LookupsListAssertions;
}
