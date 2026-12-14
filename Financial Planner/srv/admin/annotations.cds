using {AdminService} from './entities';

// The sync engine owns a connection's run record; a client write here would
// show a failing bridge as Connected.
annotate AdminService.ProviderConnections with {
  lastSyncAt       @readonly;
  lastSyncStatus   @readonly;
  lastErrorMessage @readonly;
};

// Connections are created only by claimSetupToken; a client POST would fail on
// the excluded credential column and name it in the error.
annotate AdminService.ProviderConnections with @Capabilities.InsertRestrictions.Insertable: false;
