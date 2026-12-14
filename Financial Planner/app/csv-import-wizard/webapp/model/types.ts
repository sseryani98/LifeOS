/** A file the user picked or dropped, read as text in the browser. */
export interface UploadFile {
  name: string;
  content: string;
}

/** A session as the page needs it to bind and reopen: its id and step. */
export interface SessionRef {
  ID: string;
  wizardStep: number;
}

/** A reference entry created on the fly. */
export interface CreatedEntity {
  ID: string;
  name: string;
}

/** The post-import summary save returns. */
export interface ImportSummary {
  importLogId: string;
  transactionCount: number;
  totalAmount: number;
  topVendorName: string | null;
  newVendorNames: string[];
}

/** The create dialog's state. */
export interface CreateDialogState {
  title: string;
  entitySet: string;
  needsCategory: boolean;
  name: string;
  categoryId: string;
}
