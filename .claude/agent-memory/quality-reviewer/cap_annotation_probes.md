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
- **A projection's `order by` is NOT applied to an `$expand` into it.** `entity Kids as projection on
  p.Kid order by at desc, ID` sorts a direct read of `Kids`, but `View { kids }` expanded via
  `.columns(v=>{v.kids(k=>{...})})` came back in key order. So an after-READ sort of an expanded
  association (Project Tracker `registerOrder.ts`) is **Justified**, never Missed-for-`order by` —
  despite the skill reference's §Implicit sorting pointing there. Severity rank orders (Critical>High>
  Medium>Low) are not column orders either.
- **Harness recipe:** scratch dir, `NODE_PATH="c:/Projects/Life OS/node_modules" node t.js`; give the
  probe CDS a `namespace` (a service projection named like its entity is a circular ref otherwise); set
  `cds.env.requires.db = {kind:'sqlite', credentials:{url:':memory:'}}` before `cds.connect.to('db')`;
  `cds.deploy(rawCsn)` with no `.to()` (a `.to('sqlite::memory:')` is a second DB), not the
  `for.nodejs` model (that one re-generates FKs and fails). No `express` at the root — query
  service views through `cds.db.run(SELECT.from('Svc.View'))` instead of `cds.serve`.

Related: [[reference-review-gotchas]]
