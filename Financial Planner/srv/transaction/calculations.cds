using {
  TransactionService,
  TransactionService.VendorCategoryAlternatives,
  TransactionService.ImportSessionStateTypes
} from './entities';

extend projection TransactionService.Transactions with {
  // Status → ObjectStatus colour: auto = Positive (green), user_corrected =
  // Information (blue), uncategorized = Critical (orange).
  case
    categorizationStatus
    when 'auto'
         then 3
    when 'user_corrected'
         then 5
    else 2
  end          as statusCriticality : Integer,
  // Header amount colour: a refund (money back) is Positive; a charge stays Neutral.
  case
    when amount > 0
         then 3
    else 0
  end          as amountCriticality : Integer,
  case
    when split.myShareAmount is not null
         then true
    else false
  end          as hasSplit          : Boolean,
  // Object-page title: the vendor once one is assigned, the bank text until then.
  coalesce(
    vendor.name, rawDescription
  )            as headerTitle       : String(1000),
  // Filled per object-page read by the matcher, which no SQL expression can run.
  virtual null as matchedPattern    : String(1000),
  virtual null as matchConfidence   : String(20),
  categoryAlternatives              : Association to many VendorCategoryAlternatives
                                        on categoryAlternatives.vendor_ID = vendor.ID
};

extend projection TransactionService.ImportStagingRows with {
  // Status colours: a New row reads green, a duplicate awaits a decision
  // (orange), an Excluded row failed (red).
  case
    bucket
    when 'new'
         then 3
    when 'duplicate'
         then 2
    else 1
  end                               as bucketCriticality            : Integer,
  // Undecided blocks the save (orange), Import Anyway books (green), Skip is settled.
  case
    duplicateDecision
    when 'undecided'
         then 2
    when 'import'
         then 3
    else 0
  end                               as duplicateDecisionCriticality : Integer,
  1                                 as errorCriticality             : Integer,
  matchedTransaction.postedAt       as matchedPostedAt,
  matchedTransaction.rawDescription as matchedRawDescription,
  matchedTransaction.amount         as matchedAmount,
  file.fileName                     as fileName,
  // The inline row actions are offered only where the server accepts them.
  case
    when bucket = 'new'
         and isCleared = false
         then true
    else false
  end                               as canClear                     : Boolean,
  case
    when bucket = 'new'
         and isCleared = true
         then true
    else false
  end                               as canUndoClear                 : Boolean,
  case
    when bucket = 'duplicate'
         then true
    else false
  end                               as canDecide                    : Boolean,
  case
    when bucket = 'duplicate'
         or bucket = 'excluded'
         then true
    else false
  end                               as canMoveToNew                 : Boolean
};

extend projection TransactionService.CardInstances with {
  // A card with an open import reads "In Progress" in the card table; null
  // keeps the cell empty for every other card.
  case
    when exists importSessions[state = 'open']
         then 'open'
    else null
  end as openImportState       : String(20),
  case
    when exists importSessions[state = 'open']
         then 2
    else 0
  end as openImportCriticality : Integer,
  openImportStateType          : Association to ImportSessionStateTypes
                                   on openImportStateType.code = $self.openImportState
};
