# Smoke-tester memory

## Financial Planner
- Dev profile (`cds watch`, SQLite in-memory) starts with ZERO transactions/cards (db/seed is gitignored) and Transaction fields are @readonly in the service, so no draft/OData seeding works. Seed by a preload: `CDS_TYPESCRIPT=true NODE_ENV=development node --import tsx -r <seed.cjs> ../node_modules/@sap/cds/bin/serve.js all --port 4004` with `cds.on('served')` doing `INSERT.into('com.financialplanner.Transaction')` (cardInstance is nullable, so no FK). Without `--import tsx` + `CDS_TYPESCRIPT` the .ts handlers do not load (501 "no handler"), and without `all` no service is served.
- Transactions list defaults to Posted Date "Last 7 Days" + Status "Uncategorized": seeded rows look like "No data found". Expand header via `[id$="DynamicPageTitle-expandBtn"]`, clear the date, press Go (`...FilterBar::Transactions-btnSearch`).
- Shell nav is collapsed: expand "Transactions" via its `.sapTntNLIExpandIcon`, or deep-link `index.html#/Transactions(ID=...,IsActiveEntity=true)`. `/transactions/webapp/index.html` is 404.
- Baseline console noise (ignore): Component-preload 404s, i18n_en 404s, lrep 404s, `storeInnerAppStateAsync`, `DraftMessages` $select, `matchedPattern` drill-down, PropertyInfo FUTURE FATAL.

## Playwright MCP
- Screenshots must be written under `<repo>/.playwright-mcp/` (scratchpad paths are refused). No `browser_press_key`; use `browser_type` with `submit: true` for Enter. `<input type=number>` is typed via its `-inner` id.
- The browser console log is shared across parallel lanes; filter by timestamp when using `all: true`.
