/** SimpleFIN external pages opened in a new browser tab. */
export const SIMPLEFIN_URL = {
  SETUP: "https://bridge.simplefin.org/simplefin/create",
  DASHBOARD: "https://bridge.simplefin.org/",
} as const;

/** Add-Connection dialog fragment name and control ID. */
export const ADD_CONNECTION_DIALOG = {
  FRAGMENT: "com.financialplanner.connectionmanager.view.AddConnectionDialog",
  ID: "idAddConnectionDialog",
} as const;

/** OData V4 operation paths the ConnectionService invokes. */
export const ODATA_OPERATION = {
  CLAIM_SETUP_TOKEN: "/AdminService.claimSetupToken(...)",
  SYNC_NOW: "AdminService.syncNow(...)",
} as const;
