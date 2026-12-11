# ux-tester memory

Earned on real UX passes, not theory. Apply them to every module that runs on UI5 Horizon.

- **Never trust the rubric's own contrast numbers — compute them.** Planner THEME.md claimed
  white-on-Amber was ~3.8:1; it measured ~2.6:1. A doc-claimed ratio is a hypothesis.
- **Measure contrast against the background the text actually sits on**, not against white. A
  link colour that passes on white can fail on the tinted page background.
- **Measure the painted element, not its container.** UI5 nests controls, and the inner layer often
  repaints over your override: `.sapTntSideNavigation`/`.sapTntNLI` inside the aside,
  `.sapMBtnInner` inside the button, `.sapFDynamicPageContent` inside a themed page.
- **Diff every THEME.md custom property against computed `:root`.** A variable missing from the
  override file (e.g. `--sapGroup_ContentBackground`) silently falls back to stock Horizon.
- **Known Horizon-blue (`#0064D9`, `rgb(0,100,217)`) leak points:** IconTabBar selected state, Wizard
  progress step, CheckBox (`.sapMCbBg`), focus outlines on side-nav items.
- **Known radius leak points under a 0-radius theme:** ObjectPage `.sapUxAPBlockContainer`, the
  floating draft footer (`.sapMIBar.sapMTBInactive`), DynamicPage header collapse/pin buttons,
  side-nav items (`.sapTntNLI`), Wizard step container.
- **Font leaks:** check `.sapMBtnInner` and Wizard titles; stock `72-Bold`/`72-Semibold` survives an
  override that only targets `.sapMBtnContent`.
- **Header shadows/separators** the doc specifies are easy to leave unimplemented — measure
  `box-shadow` and `border-bottom`, do not eyeball.

Run one sweep per page before the targeted checks — it catches all leaks of the classes above in a
single `browser_evaluate`:

```js
[...document.querySelectorAll("body *")].filter(el => el.offsetParent).flatMap(el => {
  const cs = getComputedStyle(el), hits = [];
  if (/rgb\(0, 100, 217\)/.test(cs.color + cs.backgroundColor + cs.borderColor + cs.outlineColor)) hits.push("horizonBlue");
  if (parseFloat(cs.borderRadius) > 0 && el.offsetWidth > 24) hits.push(`radius ${cs.borderRadius}`);
  if (/^"?72/.test(cs.fontFamily)) hits.push("font72");
  return hits.length ? [{ cls: el.className.toString().slice(0, 60), hits }] : [];
}).slice(0, 80);
```

Adjust the blue, radius and font tests to the module's own THEME.md — they encode the planner's
contract (no SAP blue, 0 radius, DM Sans). Note any element that legitimately needs a radius
(Wizard step circles at 50%), so it is not reported again.

**Coverage gaps to say out loud, not skip:** a step that needs a file upload, a list with no rows,
and sibling pages built on the same template you did not open. Report them as unreached and name
the findings likely to repeat there.

## Contrast — every state, every surface (from the D-316 contrast ruling, 2026-10-30)

- Measure button text contrast at **rest, hover and pressed** — the worst planner failure was the
  pressed state (Horizon blue text on the pressed fill, 1.11:1), invisible at rest.
- Focus rings are non-text: need 3:1 against **each** surface they can sit on (white, page bg, side
  nav), not just one. Amber `#C8973E` failed 3:1 everywhere.
- Link hover/active/visited colours often stay stock Horizon `#0064D9` after the rest colour is
  themed — check all four link states.

## Where leaks actually live (from the D-318 CSS fix, 2026-10-30)

- Side-nav focus ring is a hardcoded `::after` border (`#0032A5`), not `outline` — an `outline`
  read with style `none` is a false lead. Inspect `getComputedStyle(el, "::after")`.
- Horizon gets bold from the `72-Bold` font face, not `font-weight`; after a font swap check titles
  still compute 700.
- Empty-state illustrations ("No data found") stay Horizon blue — non-interactive, accepted.
- Input fields stay white on Parchment cards by design (editable affordance, THEME.md §5.6).
- Port 4004 may be held by another session's server — check before `npm start`, don't kill it.

## Financial Planner

- [Playwright driving](modules/financial-planner/playwright_driving.md) — shell URL, nav by click not hash, baseline console noise, drafts, probe recipe

## False positives to skip (from D-006/D-012, 2026-10-30)

- `sap.ui.unified.FileUploader` hides a native `<input type=file>` at opacity 0.01 — its Arial
  font and browser button are invisible. Measure the visible UI5 button, not the native input.
- The italic placeholder ("No file chosen", "Select a card") is Horizon's normal style, not a leak.
- Illustrations paint from `--sapContent_Illustrative_ColorN`; `--sapIllus_*` are only aliases.
- Drive button **hover** — default/transparent buttons leaked Horizon blue only on hover.
- FE column alignment is type-derived (timestamps/numbers end-align, text begin-aligns) — not a
  defect unless a design doc specifies otherwise. A D-020 "Last Sync right-aligned" finding led to a
  manifest override that Human Review reverted (2026-11-04); `lint:default-attrs` now bans it.

## Project Tracker

- [Standalone page has no theme](modules/project-tracker/standalone_page_has_no_theme.md) — stock Horizon values standalone; theme lens needs the shell; Postgres shell recipe; nested-list clipping check
- Shell run recipe: PT `CDS_ENV=journey npx cds serve --port P1` (seeded in-memory, Workspace "Journey Board", no Defects/TestRuns), FP `CDS_ENV=development npx cds serve --port P2` (SQLite, no Postgres needed), proxy `ONE_ORIGIN_PORT=P3 ONE_ORIGIN_PREFIX_PORT=P1 ONE_ORIGIN_DEFAULT_PORT=P2 node serveOneOrigin.mjs`. Load `/index.html#ProjectView` first, then JS-click the `.sapTntNLISecondLevel` "Project View" (scrollIntoView first); a bare `/index.html` load + click does not navigate. Seed Defects/TestRuns by POST to `/service/trackerSvcs/Defects|TestRuns` (need `workspace_ID`, `description`) for reason list + gate tile.
- Playwright viewport defaults to 354px tall: MessageToast (bottom-centre of viewport) then overlaps header content. Resize to 1440x900 before judging toast/overlap claims — the "toast overlaps reason list" claim was an artifact.
- My contrast helper treats `rgba(0,0,0,0)` as black: resolve the painted ancestor bg first (placeholder 3.81:1 was a false alarm; real 5.27:1).
- SPEC-05 build: reason list is a `sap.m.Text` with whitespace indent (not `sap.m.List`/Link per DS §8.1); gate subheader ellipsizes with a real initiative name ("executed Nov …"), hiding BR-25's date; tile footer ellipsizes always.
- Force UI state for review via `sap.ui.getCore().byId(layoutId).getModel('ui').setProperty('/readFailed', true)`; the OData context is read-only (setProperty throws). The error MessageStrip sits in ObjectPage `headerContent`, so it vanishes when the header snaps.
- Ports 4000/4004/4005 may be held by other sessions (4000 is NOT the proxy: shell 404s). Use own ports 4013-4015 per the recipe; `netstat`+`taskkill` them after. Seed `Defects` needs `title`+`description`+`severity_code`+`status_code`; `TestRuns` has no `description` (needs `total,passed,failed,linesPct,branchesPct,executedAt`). Seed BEFORE page load, then reload with a new `?x=N` query — a hash-only navigate does not reload the shell.
- UI5 `Button` JS `.click()` on the root does not fire `press`; use `browser_click` with `[id$="idXxxButton"]` to open dialogs. Dialogs/strips/inputs measured 0 radius, DM Sans, labels 5.71:1 — dialog theme was clean on SPEC-05.
- Dialog review recipe (SPEC-06): `CDS_ENV=journey` is in-memory, so no throwaway DB needed. Open via `browser_click [id$="idPlanSprintButton"]`; UI5 table-cell controls repeat ids, so target `[id*="idStoryIdInput"] input` or `[id$="idRowsTable-0-arrow"]`, and `getByRole('option',{name})` for Select items. MessageBox refusals/successes are `.sapMDialog` too, so read them from `innerText`.
- SPEC-05 build: UI text says "Sprint" where spec/DS say "Initiative" (statusSectionTitle, completeInitiative=Complete Sprint); header (reason chain + tile wrapping) pushes Next Action below the fold at 1100x800 (DS §7.2).
- Dialog standalone run (SPEC-15, `/project-view/webapp/index.html` on a journey server): dialogs measured 12px radius + stock `72` font = the standalone no-theme artefact, not a finding; judge theme only through the shell. SegmentedButton selected state is only a `#EDF5FF` inner bg (`.sapMSegBBtnInner`, ~1.1:1 vs unselected) plus `aria-selected=true`; initial focus lands on the first segment, so its focus ring reads as "selected" when the other is.
