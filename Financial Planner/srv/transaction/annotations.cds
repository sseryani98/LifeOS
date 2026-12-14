using {TransactionService} from './entities';

// A session is created only by startCsvImport and removed only by discard or
// save; a bare POST or DELETE would skip the parse or the booking.
annotate TransactionService.ImportSessions with @Capabilities: {
  InsertRestrictions.Insertable: false,
  DeleteRestrictions.Deletable : false
};

// Only the wizard step is the page's to write; the state moves only through
// startCsvImport, discard and save, and rows and files only through the parse.
annotate TransactionService.ImportSessions with {
  cardInstance   @readonly;
  state          @readonly;
  showCardColumn @readonly;
  importLog      @readonly;
  files          @readonly;
  rows           @readonly;
  wizardStep     @assert.range: [
    1,
    3
  ]  @assert.range.message: '{i18n>ingestion.csv.wizardStepOutOfRange}';
};

// Rows come only from parsed files and go only with their session.
annotate TransactionService.ImportStagingRows with @Capabilities: {
  InsertRestrictions.Insertable: false,
  DeleteRestrictions.Deletable : false
};
