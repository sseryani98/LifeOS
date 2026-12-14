using {AdminService} from './entities';

extend projection AdminService.ProviderConnections with {
  // Status cell colour: a working bridge reads green, a failed sync red. Never
  // Synced stays neutral, and 0 (not null) keeps the cell's colour defined.
  case
    lastSyncStatus
    when 'success'
         then 3
    when 'error'
         then 1
    else 0
  end as lastSyncStatusCriticality : Integer
};
