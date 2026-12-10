---
name: pt-verb-review-notes
description: Project Tracker mcp/verbs structure-review facts that look like defects but are not, and the twin seams that are
metadata:
  type: reference
---

- `runReadVerb` (mcp/verbs/shared/runVerb.ts) opens no transaction — it passes `ctx.service` straight to the gateway. So a read verb calling `WorkspaceHealthService` (which queries the global `cds.db` via HealthDataService) is NOT a split-snapshot bug; don't report it.
- next_action (`_selectCandidateAction`) and project_view (`_resolveNextAction`) each hand-assemble `CandidateChain[]` for `TargetResolver.resolveCandidateAction`. The engine is shared, the input assembly is twinned — check both when either changes.
- An ordering/derivation added to srv `ProjectViewService.applyProjectViewSections` (OData page path) does NOT reach the `project_view` verb, which reads registers itself via `trackerGateway.readDefects/readDecisions/readActivities`. Grep `mcp/verbs/projectView.ts` whenever srv page-read logic changes (found 2026-12-08: `RegisterOrder` sorted page only). As of 2026-12-09 `RegisterOrder` is gone; page register order is `@UI.PresentationVariant.SortOrder` in `app/project-view/annotations/{defects,decisions,activities}.cds` — compare the gateway `.orderBy` against those.
- Positions are CDS `Integer`, so `Number(...)` around a position is a Map-miss guard, not PG decimal coercion.
