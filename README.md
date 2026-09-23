# Little Town — financial-awareness world

Live app: https://little-town-game.amineratit6.chatgpt.site

Full source ZIP: https://little-town-game.amineratit6.chatgpt.site/downloads/little-town-source.zip

A mobile-first 2D world that makes recorded real-world spending visible. Buildings represent spending categories, and learning earns game rewards.

## What the places mean

- Market: groceries and household purchases.
- Restaurant: dining and takeaway purchases.
- Coffee Shop: coffee and café spending.
- Money Hub: all records, category shares, and the selected month. Other spending is included here.
- Academy: questions about the amounts, averages, and proportions in the user's recorded spending.
- Plan House: user-chosen monthly category limits. No money is moved.
- Rewards: awareness badges and a cosmetic trail bought with game coins.

The old basket-buying, delivery-profit, coffee-brewing, and coin-savings mechanics have been removed. Recording or importing spending earns no coins or XP. Rewards come from reviewing categories, answering questions, and planning. Game coins have no cash value.

## Starting your own town

The first screen uses clearly labeled fictional sample data. Choose **Use my spending**, select a supported currency, and start an empty personal town. The sample records and sample rewards are replaced; real transactions are never mixed with the sample records. The previous prototype's save is left untouched under its original browser-storage key.

Use **Add spending** to record a purchase or refund. Tap a record to edit its amount, date, category, or description. Money Hub lets you select a month. All amounts are stored as integer minor units; currencies are not converted or combined.

## CSV import and export

Import from Money Hub. Required columns: `date,amount,category,description`. Optional columns: `currency,external_id`.

- Dates: `YYYY-MM-DD`, not in the future.
- Amounts: decimal point, at most two decimal places. Positive = purchase, negative = refund.
- Categories: `market`, `restaurant`, `coffee`, `other`.
- Currency, if provided, must match the town currency.
- The file must be at most 1 MB; a town supports at most 5,000 records.
- Every row is validated before import. Invalid rows reject the file without partial changes.
- An import preview shows new records and skipped duplicates. Reimporting records with the same external ID skips them. Without an ID, matching date, amount, category, and description are compared with their occurrence counts.
- Export a backup from Profile. Exports can be imported again without duplicating the existing records.

Purchase shares and averages use positive purchase amounts. Net spending subtracts refunds; the interface labels these separately.

## Current personalization and limits

Questions, lessons, and daily mission suggestions are derived from recorded category totals using built-in templates. This is not a live AI integration, and the app explicitly says so. AI-generated coaching needs a configured provider and a server-side integration before activation. There is no API key configured and no spending data is sent to a model.

A future AI integration should send only the category summaries the user agrees to share, keep credentials server-side, validate generated amounts against the ledger, and protect the endpoint with authentication and rate limits. Provider setup and a backend are still required.

There is no bank connection, account system, cloud sync, or active partner discount program. Records and progress stay in browser storage on the current device. Clearing that storage removes the records; use the CSV export for backups. This prototype cannot verify real purchases or issue real discount vouchers.

## Run and verify

Open `index.html` directly, or run `npm start` with Node.js 18+ and visit http://localhost:4173.

- `npm test`: 19 tests covering monetary precision, refunds, category totals, period filtering, CSV parsing, duplicate handling, save restoration, learning rewards, and road routing.
- `npm run build`: copies the six deployable assets into `dist/` and generates `dist/downloads/little-town-source.zip` from the current source. No dependencies need to be installed.

`.openai/hosting.json` binds the existing public Sites project. Deploy `dist/`. The downloadable ZIP includes all source, illustrations, tests, development scripts, and this guide. It excludes Git history, generated files, credentials, and browser-stored spending records.

## Source

- `engine.js`: ledger, questions, missions, CSV validation, rewards, and road graph.
- `game.js`: map, transaction forms, import preview, panels, local saves, audio and interactions.
- `styles.css`, `art.js`, `index.html`: interface, illustrations, and accessible controls.
- `tests/finance.test.cjs`: financial-awareness and gameplay checks.
- `source-archive.cjs`: builds the source ZIP using Node.js built-in modules.
