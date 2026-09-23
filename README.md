# CBI Money Quest — banking concept prototype

Live app: https://little-town-game.amineratit6.chatgpt.site

Full source ZIP: https://little-town-game.amineratit6.chatgpt.site/downloads/little-town-source.zip

An independent hackathon concept inspired by Commercial Bank International UAE. It wraps the original Money Town game in a mobile banking experience. It is not an official CBI application.

## Run

Requires Node.js 18 or later. No dependencies need to be installed.

- `npm start` (or `node server.cjs`): open http://localhost:4173.
- `npm test` (or `node --test tests/*.test.cjs`): 29 financial and game checks.
- `npm run build` (or `node build.cjs`): generate the deployable `dist/` folder and complete source ZIP.
- On Windows PowerShell, use `npm.cmd` if the system blocks `npm.ps1`.

Use a local HTTP server for the banking-to-game messaging flow. The original standalone game is available at `/town.html`.

## Demo flow (2–3 minutes)

1. From Home, choose **Play now**, then **Enter my money world**.
2. Visit the original Coffee Shop and make a prediction.
3. Discover the AED 487 total; inspect all 17 supporting transactions.
4. Choose **I see the pattern**, then **Next discovery** to visit delivery and restaurant questions.
5. Finish the quest to earn a total of 120 Quest Points.
6. Explore Rewards and redeem an illustrative demo voucher.

Correct and incorrect guesses earn the same points. Completing the same quest again cannot duplicate rewards. More → Settings → Reset demo progress restores the starting state for another presentation.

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

- Mobile banking shell with Home, Accounts, Pay, Rewards and More; centered phone frame on desktop.
- Account details, full transaction feed and filters, financial overview, credit/debit card views and simulated card controls.
- Payment previews ending in **Demo mode — transactions are disabled**. No balance mutation.
- Original game map, buildings, movement, paths and illustrated style retained.
- Separate, versioned game-context interface and validated same-origin event messaging.
- Three personalized demo discoveries, evidence lists, explanations, progress, XP, points and an awareness badge.
- Illustrative VOX, Careem, Costa and Noon rewards; local demo redemption without official partnership claims.
- Privacy, approved-field preview, why-this-quest explanations, profile, settings, loan empty state, support information and downloadable fictional statements.
- Source ZIP generated on every build from an explicit source allowlist.

## Personalization mode

The user selected **demo lessons for now**. No live AI calls are made. The interface states this explicitly.

The optional provider interface receives only relevant category totals, counts and comparisons. Structured response validation prevents altered answers/choices and always attaches engine-owned evidence and factual explanations. Invalid responses fall back to demo content. A real generative provider is not configured or deployed; it would require a server-side integration, credentials and further narrative validation.

## Module layout

- `bank-data.js`: 48 fictional transactions, account snapshots, previous-month aggregate.
- `bank-engine.js`: arithmetic, reconciliation, patterns, evidence, aggregate privacy allowlist.
- `quest-engine.js`: structured content, provider boundary, game contract, event validation, rewards and save restoration.
- `bank.js`, `bank.css`, `index.html`: banking screens and navigation.
- `bank-integration.js`: adapter connecting banking context to existing game panels and events.
- `town.html`, `game.js`, `engine.js`, `styles.css`, `art.js`: original standalone game with minimal integration hooks.
- `GAME-CONTRACT.md`: protocol, units, event semantics, privacy and module boundaries.
- `tests/bank.test.cjs`: 10 banking/quest tests.
- `tests/finance.test.cjs`: 19 existing standalone game tests.
- `source-archive.cjs`: portable ZIP builder using only Node's built-in modules.

## Prototype boundaries

All banking customers, transactions, balances, cards and rewards are fictional. No authentication, real APIs, payments, credentials, OTPs or usable vouchers exist. Quest progress is stored on this device under `cbi.moneyquest.demo.v1`. Original standalone saves under `little-town.finance.v2` are preserved. There is no cloud sync or production trust boundary for client-owned points.

Only `dist/` is deployed. The source ZIP excludes Git history, generated output, secrets and browser storage. `.openai/hosting.json` binds the existing public Sites project. Fonts use Google Fonts when available, with system fallbacks.

