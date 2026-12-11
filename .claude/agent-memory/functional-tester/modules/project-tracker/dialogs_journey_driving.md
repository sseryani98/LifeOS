---
name: pt-dialogs-journey-driving
description: Driving project-view custom dialogs (SPEC-15) with own Playwright against the journey profile; selectors, tri-state, drag, restart-per-FUT
metadata:
  type: reference
---

- Journey server (in-memory SQLite, seed = the FUT preconditions): `PORT=4005 CDS_ENV=journey CDS_TYPESCRIPT=true node --import tsx ../node_modules/@sap/cds/bin/serve.js` from the module; page `/project-view/webapp/index.html`. Every write FUT dirties it - restart (kill the :4005 LISTENING pid with `taskkill //PID n //F //T`) before each FUT.
- Own Playwright from a scratch .cjs (`createRequire(<module>/package.json)("playwright")`, headless launch) beats the shared MCP browser (sibling lane hijacks it).
- NEVER put `python -` in a command: it waits on stdin and hangs the call; a backgrounded half-run of the script then wrote to the server and dirtied it.
- Row controls in the dialog table get ids `idXxx-<…>idRowsTable-N`; `[id$=]` fails, `[id*=]` matches inner spans (strict mode). Use `[id*="idStoryIdInput"] input`, `.sapMSlt` + `.sapMSelectList li:visible`, `textarea`, `.sapMCb`, `button[id*="idRemoveStoryRowButton"]`.
- Ships UI tri-state is NOT readable from `.checked`/getSelected; read the model: `Element.getElementById(id).getBindingContext("planning").getProperty("shipsUi")` (null -> click -> true -> click -> false).
- Row reorder: `dragTo` does nothing; manual `mouse.move/down/move(steps)/up` from the row's left edge to the target row works.
- Dialog buttons: use ids (`idSaveSprintPlanningButton`, `idCompleteSprintConfirmButton`, label is "Complete Sprint" not "Confirm"); Warning box OK = `getByRole("button",{name:"OK"})`; toast `.sapMMessageToast` lasts ~3s, poll every 150ms.
- Scratch PG recipe: db.cjs (create/drop, name regex-guarded), `cds deploy` with `CDS_REQUIRES_DB_CREDENTIALS_DATABASE`, seed Area->Engagement->Workspace by plain OData POST (service entities are writable), counts via pg on `com_lifeos_projecttracker_*`. `sap-messages` response header carries the warning (`curl -i`).
