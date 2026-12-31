# Finora — personal finance and Money Quest

Live app: https://little-town-game.amineratit6.chatgpt.site

Full source ZIP: https://little-town-game.amineratit6.chatgpt.site/downloads/finora.zip

An independent financial awareness prototype. All account activity and benefits are fictional.

## Run

Requires Node.js 22.13 or later (local SQLite cache). Run npm install to install the migration tools.

- `npm start` (or `node server.cjs`): open http://localhost:4173.
- `npm test` (or `node --test tests/*.test.cjs`): 50 financial, game, privacy, cache and failure checks.
- `npm run build` (or `node build.cjs`): generate the deployable `dist/client` and `dist/server` folders and complete source ZIP.
- On Windows PowerShell, use `npm.cmd` if the system blocks `npm.ps1`.

Use a local HTTP server for the banking-to-game messaging flow. The original standalone game is available at `/town.html`.

## Demo flow (2–3 minutes)

1. From Home, choose **Play Money Quest**.
2. Visit the original Coffee Shop and make a prediction.
3. Discover the AED 487 total; inspect all 17 supporting transactions.
4. Choose **I see the pattern**, then **Next discovery** to visit delivery and restaurant questions.
5. Finish the quest to earn 170 Quest XP, plus 5 XP for each first area visit.
6. Explore Rewards and redeem an illustrative demo voucher.

Correct and incorrect guesses earn the same XP. Completing the same quest again cannot duplicate rewards. Profile → Settings → Reset demo progress restores the starting state for another presentation.

## Fictional financial data

The fixed demo period is August 2026. The fictional as-of date is 1 September 2026; the card payment is due on 9 September (8 days).

| Metric | AED |
| --- | ---: |
| Monthly income | 12,000.00 |
| Monthly expenses | 9,227.00 |
| Monthly surplus | 2,773.00 |
| Current account | 14,820.25 |
| Savings account | 3,820.00 |
| Total balance | 18,640.25 |
| Credit used / limit | 3,420.00 / 10,000.00 |

The 48 transactions include one salary credit and 47 expenses. Fixed expenses total AED 5,520; groceries total AED 750; discretionary expenses total AED 2,957. Coffee is AED 487 across 17 purchases, delivery AED 820 across 11, restaurants AED 690, entertainment AED 340, and shopping AED 620.

The brief's illustrative AED 8,327 total did not equal its required expense categories. This implementation derives AED 9,227 from the exact specified categories plus grocery transactions. Current opening balance AED 12,047.25 + income AED 12,000 − expenses AED 9,227 = closing balance AED 14,820.25. Savings has no movement. The credit-card balance is a separate prior statement, not a duplicate current-account expense.

All money uses integer fils. Shares, savings rate (23.11%), utilization (34.2%), comparisons, merchant counts and evidence are computed deterministically. July comparisons use an explicit fictional aggregate snapshot, labeled in Financial Overview.

## What is implemented

- Responsive Home, Insights, Money Quest, Companion and Rewards, with light and dark themes.
- Select 7D or 1M to inspect daily balances. The chart reconciles opening balances with dated ledger entries. Select a spending category to see its evidence.
- The profile menu includes transaction history, statement export, privacy and settings.
- Original game map, buildings, movement, paths and illustrated style retained.
- Separate, versioned game-context interface and validated same-origin event messaging.
- Three personalized discoveries with deterministic fallback lessons, evidence lists, explanations, progress, XP and an awareness badge.
- Mock eligible card offers, and completion-based Money Quest unlocks. XP has no monetary value and is never spent on coupons.
- Privacy, approved-field preview, why-this-quest explanations, profile, settings, support information and downloadable fictional statements.
- Source ZIP generated on every build from an explicit source allowlist.

## Backend personalization

The browser calls GET /api/money-quest. The server analyzes the existing bank-data.js ledger with bank-engine.js, builds the exact QuestEngine.contentInput allowlist, and calls OpenAI Responses once for all three existing discovery packs. There is no duplicate banking dataset. The game endpoint does not accept client prompts, context, hashes, categories or account identifiers.

Configure OPENAI_API_KEY as a **server-side secret**, and OPENAI_MODEL as gpt-6-luna. Neither value is bundled into client assets. Local development reads environment variables from the process; no key or .env file is included in the download. Hosting uses a Worker and a D1 DB binding. Local development uses .local/ai-cache.sqlite, excluded from Git and archives.

The summary contains AED category totals/counts/comparisons, income, expenses, surplus, savings rate, utilization, recurring aggregates and neutral detected patterns. Identity, account/card details, merchant names, individual transactions and evidence IDs never reach OpenAI. The Privacy page previews this exact allowlist. Income shares and surplus provide context; high spending is not labeled bad.

Responses uses strict JSON Schema, store:false and a bounded output budget. The model creates short questions, an MCQ, learning card, message, mission, explanation and next topic. It cannot introduce financial numbers. The only numeric echo accepted is an exact verified count-and-category phrase. Instead, a literal {{fact}} placeholder is replaced with the backend's verified category count and total. Unknown keys, placeholders, unverified numeric literals (including Unicode numbers), common spelled-out numbers, invalid choices and markup are rejected. Financial answers, choices and evidence remain engine-owned. This deliberately limits narrative financial claims; it is not a financial-advice service.

A SHA-256 fingerprint covers only aggregate context, model and content-contract version. Unchanged ready content is reused indefinitely and revalidated on every read. D1 stores the raw validated wording, not transactions or credentials. An atomic SQL lease prevents duplicate concurrent generation. Pending requests receive playable fallback lessons. Failures wait an hour before another attempt; at most three attempts per fingerprint are allowed. There is no public cache-reset or arbitrary-generation endpoint. A changed context/model/contract produces a new fingerprint. Once exhausted, operator intervention or a legitimate version/context change is required.

Network errors, missing credentials/cache, rate limits, quota exhaustion, malformed JSON and validation failures all preserve the existing game with clearly labeled deterministic fallback content. The extra learning MCQ earns no accuracy-based reward.

Schema changes are generated with npx drizzle-kit generate. Sites applies the checked-in migration during deployment; the Worker never creates production tables at runtime. The local server applies the same migration to its private SQLite file.

Official API references: [Structured Outputs](https://developers.openai.com/api/docs/guides/structured-outputs), [model catalogue](https://developers.openai.com/api/docs/models).

## Module layout

- `bank-data.js`: 48 fictional transactions, account snapshots, previous-month aggregate.
- `bank-engine.js`: arithmetic, reconciliation, patterns, evidence, aggregate privacy allowlist.
- `quest-engine.js`: aggregate allowlist, API adapter, fallback content, game contract, XP, unlocks and save migration.
- `ai-service.cjs`: strict generation, financial placeholder validation, fingerprint and persistent cache.
- `worker-entry.js`: deployed backend and static asset routing.
- `db/schema.ts`, `drizzle/`: cache schema and generated migration.
- `local-cache.cjs`: local SQLite adapter.
- `bank.js`, `bank.css`, `index.html`: banking screens and navigation.
- `bank-integration.js`: adapter connecting banking context to existing game panels and events.
- `town.html`, `game.js`, `engine.js`, `styles.css`, `art.js`: original standalone game with minimal integration hooks.
- `GAME-CONTRACT.md`: protocol, units, event semantics, privacy and module boundaries.
- `tests/bank.test.cjs`: 11 banking/quest tests.
- `tests/ai.test.cjs`: 14 privacy, validation, cache, concurrency and failure checks.
- `tests/finance.test.cjs`: 19 existing standalone game tests.
- `source-archive.cjs`: portable ZIP builder using only Node's built-in modules.

## Prototype boundaries

All banking customers, transactions, balances, cards and rewards are fictional. No bank authentication, banking APIs, payments, OTPs or usable vouchers exist. Only the backend personalization service calls a real external API. Quest progress is stored on this device under `finora.moneyquest.demo.v1`. Original standalone saves under `little-town.finance.v2` are preserved. There is no cloud sync or production trust boundary for client-owned XP or coupon eligibility.

The Worker, client assets and schema migrations are packaged for deployment. Only client assets are served as static files. The source ZIP excludes Git history, generated output, secrets and browser storage. `.openai/hosting.json` binds the existing public Sites project. Fonts use Google Fonts when available, with system fallbacks.


## Rewards and saved progress

Quest XP starts at 1,240 (level 4; 400 XP per level). Predictions earn 25 XP, reflections 15 XP and path completion 50 XP. Coupon eligibility depends on completed discoveries, never spending less or choosing the correct answer. Bank loyalty points are a separate concept with no fabricated customer balance. All card offers and Money Quest coupons are explicitly illustrative, have eligibility/expiry/terms, and generate unusable local DEMO codes.

Existing version-1 saves migrate to version 2 without losing discoveries or card preferences. Legacy vouchers are archived; old point balances are not converted into financial value. The original standalone game remains unchanged. All dates and expiry evaluation follow the fixed demo as-of date.

## Deriv hackathon upgrade

Run npm start with Node 22.13+ and open Home → Companion. Try Coffee spending, then What if I cut it by 20%? The August demo surplus changes from AED 2,773 to AED 2,870.40 in the simulation. Try the monthly deposit control with AED 500 to see the remaining allocation and a year of deposits. No balances change. The three most recent prompts remain in memory until reload or demo reset.

Ask Fin posts the screened question and, for context, a short descriptor of the previous turn to `/api/ask`. The server derives the relevant figures in fils from the existing demo data, then asks OpenAI to write a direct answer using only named fact references. The server validates those references, inserts amounts and rejects unverified numbers. The question is treated as untrusted input. Browser and server checks block common identifiers and credentials but cannot recognize all personal details. Use fictional questions only. Raw chat history, individual transactions, and customer profiles are excluded from the provider payload. Generated wording can still misinterpret a question.

The primary answer path is in `fin-answer.cjs`. Only validated output is cached under a hash of the normalized question, relevant prior topic, model, version and trusted figures. Repeated questions can reuse the answer. D1 limits generation to 40 new questions per rolling hour and 120 per rolling day across the public demo. The prior guide endpoint remains for compatibility. The model receives no database access. No live generation takes place without a server key and working cache. Failures display the available demo figures with an explicit status. The browser uses a local chart only if the endpoint itself cannot be reached.

Open Money Quest from the companion and follow the map insight or Academy. The three existing scored discoveries remain available. Recommendations prioritize unfinished answers, use the generated next topic after a missed prediction and otherwise consider the companion topic. Later predictions include an estimation challenge or a hint. XP and coupon rules are unchanged. Additional spending categories support exploration in the companion only. Free-form general advice, real accounts and forecasting are outside this prototype.
