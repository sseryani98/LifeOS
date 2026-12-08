---
name: cap-annotation-probes
description: Runtime probe results at @sap/cds 9.8.4 that settle cap-annotation-hunter verdicts, plus the scratch-probe harness recipe that works in this repo
metadata:
  type: reference
---

Probed 2026-12-08 against the pinned `@sap/cds` 9.8.4 (compiler 6.9.3), with an un-annotated control.

- **Bound action on a missing key is NOT 404'd by CAP.** `srv.send({event, entity, params:[{ID:missing}]})`
  reaches the `on` handler and returns normally. So a `checkWorkspaceTarget`/`checkInitiativeTarget`
  existence guard before a bound action is **Justified**, never Redundant.
- **`@flow.status` + `@from`/`@to` exists and fires** (409 `INVALID_FLOW_TRANSITION_SINGLE`), but
  `cds.compile.for.flows` throws unless the status association's target `code` is an **enum**.
  Project Tracker's `InitiativeStatus : CodeList {}` has no enum, so adopting `@flow` is a model change,
  and its fixed error key cannot carry args (e.g. `addStory`'s list of Active sprints) — keep such
  guards Justified unless the spec drops the named message.
- **Harness recipe:** scratch dir, `NODE_PATH="c:/Projects/Life OS/node_modules" node t.js`; give the
  probe CDS a `namespace` (a service projection named like its entity is a circular ref otherwise); set
  `cds.env.requires.db = {kind:'sqlite', credentials:{url:':memory:'}}` before `cds.connect.to('db')`;
  `cds.deploy(rawCsn)`, not the `for.nodejs` model (that one re-generates FKs and fails).

Related: [[reference-review-gotchas]]
