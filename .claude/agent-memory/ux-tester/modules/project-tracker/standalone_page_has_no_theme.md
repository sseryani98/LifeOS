---
name: pt-standalone-page-no-theme
description: Project Tracker's standalone project-view page renders stock Horizon, not the inherited FP theme, so theme findings need the shell
metadata:
  type: project
---

Standalone `/project-view/webapp/index.html` has no shell, so `theme-overrides.css` is not loaded. Measured: canvas `#F5F6F7` (not Warm Stone `#F0EDEA`), block containers `#FFFFFF`, Panel/List radius `12px`, font `72` (not DM Sans). Do not report these as build defects. Theme and contrast findings need the shell behind `serveOneOrigin.mjs`, or are unverifiable.

**Shell run recipe (works, ~1 min):** from each module folder `env -u CDS_REQUIRES_DB_CREDENTIALS_PASSWORD npm start` (FP 4004, PT 4005), then `node "Standards (Technical + Linting)/scripts/serveOneOrigin.mjs"` (default 4000, no env needed); open `http://localhost:4000/index.html#/ProjectView`. Shell 404s on `Component-preload.js`/`i18n_en*` are noise. Measured in shell: canvas `#F0EDEA`, block containers `#FAFAF8` r=0, but `sap.m.Panel` r=12px because `--sapGroup_BorderCornerRadius=.75rem` is unset by the override sheet (`--sapElement_BorderCornerRadius=0` does not reach Panel). ObjectStatus root colour is neutral: measure `.sapMObjStatusText`/`.sapMObjStatusIcon`, not the root.
**Clipping check:** a nested subtask list in a `sap.m.Table` cell: "rect inside `.sapMLIBContent`" is a false pass (content box overflows the `td`, `overflow:clip`). Compare against the `td` rect and use `elementFromPoint` after `scrollIntoView`.

**How to apply:** state "theme lens not verifiable standalone" and judge only layout, wording, status roles and clipping. `sap.m.Table` cell with a nested `List` clips overflow (`.sapMLIBContent{overflow:hidden}`): check `elementFromPoint` on nested ObjectStatus.
