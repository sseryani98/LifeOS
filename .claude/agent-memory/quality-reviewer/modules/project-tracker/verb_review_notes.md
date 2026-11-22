---
name: pt-verb-review-notes
description: Project Tracker mcp/verbs structure-review facts that look like defects but are not, and the twin seams that are
metadata:
  type: reference
---

- `runReadVerb` (mcp/verbs/shared/runVerb.ts) opens no transaction — it passes `ctx.service` straight to the gateway. So a read verb calling `WorkspaceHealthService` (which queries the global `cds.db` via HealthDataService) is NOT a split-snapshot bug; don't report it.
- next_action (`_selectCandidateAction`) and project_view (`_resolveNextAction`) each hand-assemble `CandidateChain[]` for `TargetResolver.resolveCandidateAction`. The engine is shared, the input assembly is twinned — check both when either changes.
- Positions are CDS `Integer`, so `Number(...)` around a position is a Map-miss guard, not PG decimal coercion.
