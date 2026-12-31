<div align="center">
  <img src="./quest-world.svg" alt="The Money Quest island in Finora" width="220">
  <h1>Finora · Money Quest</h1>
  <p>Can you guess how much 17 coffee purchases added up to last month?</p>
  <p>
    <a href="https://little-town-game.amineratit6.chatgpt.site/"><strong>Open the live demo</strong></a>
    &nbsp; · &nbsp;
    <a href="https://little-town-game.amineratit6.chatgpt.site/#quest">Explore Money Quest</a>
    &nbsp; · &nbsp;
    <a href="#run-locally">Run locally</a>
  </p>
</div>

Finora is a mobile banking prototype for exploring spending habits. **Money Quest** turns a month of transactions into a 2D town. Visit a building, predict the total, then check your guess against the purchases behind it. **Ask Fin** answers follow-up questions and compares hypothetical changes using the same ledger.

The demo uses 48 fictional transactions from August 2026. No sign-in or bank connection is required.

## Try it in two minutes

1. On **Home**, select **Play Money Quest** and visit the **Coffee Shop**.
2. Guess the monthly total. Select **See all 17 transactions** to review the purchases behind the answer.
3. Choose **I see the pattern** and follow **Next discovery** through food delivery and dining. Finish the path to unlock a badge and demo offers in **Rewards**.
4. Return to the Coffee Shop. Tap **Simulate**, adjust the slider and choose **Explain this with Fin**. You can also ask a follow-up from [Companion](https://little-town-game.amineratit6.chatgpt.site/#companion) in the banking demo.

<details>
<summary>Reveal the coffee total and the simulation</summary>

The 17 coffee purchases total **AED 487**. Reducing that category by 20% would leave an extra **AED 97.40** for the month, assuming all other amounts stay fixed.

| August figures | Recorded | Simulated |
| --- | ---: | ---: |
| Coffee | AED 487.00 | AED 389.60 |
| Total expenses | AED 9,227.00 | AED 9,129.60 |
| Income | AED 12,000.00 | AED 12,000.00 |
| Monthly surplus | AED 2,773.00 | AED 2,870.40 |

The simulation leaves the ledger, XP and reward eligibility unchanged.

</details>

## Explore the town

The bank dashboard remains the starting screen. Inside Money Quest, tap **Ask Fin** beside the monthly total or open it from a building for questions about that location. Insights, simulations, rewards and results open over the same map. Close the tool to return to your current discovery.

| Location | What you can discover |
| --- | --- |
| Money Hub | Monthly income, expenses, purchase count and surplus |
| Coffee Shop | How repeated purchases add up |
| Restaurant | The difference between ordering delivery and dining out |
| Market | Grocery and shopping totals, July comparisons and transaction evidence |
| Academy | Personalized questions, short explanations and learning quizzes |
| Savings House | Monthly surplus and a simulation of 12 equal savings deposits |
| Rewards | Offers unlocked by completing discoveries |

Each prediction earns 25 XP, each reflection earns 15 XP, and finishing the path earns 50 XP. That adds up to **170 XP**, plus 5 XP for each first visit. Correct and incorrect predictions earn the same amount. XP has no cash value. All offers and coupon codes are illustrative.

Five optional activities in **Missions** pay 10 XP each, once per activity. Compare delivery and dining, identify the largest discretionary category, count recurring expenses, complete a simulation or answer an Academy quiz. These activities leave the original coupon conditions unchanged. The bank and game use the same XP, badge and coupon records.

Progress is saved in the current browser. For a fresh walkthrough, open **Profile → Settings → Reset demo progress**.

## Run locally

Use **Node.js 22.13 or later**. The local server uses Node's built-in SQLite support and builds the client on startup.

```sh
git clone https://github.com/m1amineratit/FINORA.git
cd FINORA
npm start
```

Open [localhost:4173](http://localhost:4173/). The banking demo opens on Home. The original [standalone town](http://localhost:4173/town.html) uses a separate save.

| Command | Purpose |
| --- | --- |
| `npm start` | Build and serve the app and API. Set `PORT` to change the port. |
| `npm test` | Run the game, ledger, personalization, privacy and cache tests. |
| `npm run build` | Write the client, server bundle and source ZIP to `dist/`. |
| `npm ci` | Install the pinned development dependencies for schema work. |

On Windows, use `npm.cmd` if PowerShell blocks `npm.ps1`.

### Optional live generation

The demo runs without credentials. Money Quest has template lessons, and Ask Fin can display calculated figures with a status when generation is unavailable.

For live answers, set `OPENAI_API_KEY` in the **server environment** before starting the app. Set `OPENAI_MODEL` to override the project's default model, `gpt-6-luna`. The server reads process environment variables. To load a private local `.env` file explicitly, run `node --env-file=.env server.cjs`. Keep credentials out of the client and Git.

## How it works

The dashboard, game and companion share [one ledger](./bank-data.js). The [financial engine](./bank-engine.js) calculates totals, counts, comparisons and scenarios in integer fils. The server checks generated wording against the ledger and supplies the verified amounts shown to the player.

| Endpoint | Responsibility |
| --- | --- |
| `GET /api/money-quest` | Select spending patterns and prepare all three discovery packs in one generation request. Reuse validated lessons while the financial summary, model and content version remain unchanged. |
| `POST /api/ask` | Screen the question, select relevant figures, and validate the answer against named facts. Reuse cached answers for matching questions, context and figures. |

Quest generation uses aggregated statistics. Ask Fin also sends the screened question and a compact description of the previous turn. The backend excludes the customer's identity, account identifiers and individual transaction records from the financial context. Use fictional details in prompts.

The local cache lives in `.local/ai-cache.sqlite`. The hosted Worker uses D1. Both use the checked-in [database migration](./drizzle/). The source download uses an [explicit file list](./source-archive.cjs) that excludes credentials, local caches and Git history.

## Code guide

| Area | Entry points |
| --- | --- |
| Banking interface and navigation | [index.html](./index.html) · [bank.js](./bank.js) · [bank.css](./bank.css) |
| Map, movement and artwork | [town.html](./town.html) · [game.js](./game.js) · [engine.js](./engine.js) · [art.js](./art.js) |
| Game integration, XP and rewards | [bank-integration.js](./bank-integration.js) · [quest-engine.js](./quest-engine.js) · [integration contract](./GAME-CONTRACT.md) |
| Personalization and input checks | [ai-service.cjs](./ai-service.cjs) · [fin-answer.cjs](./fin-answer.cjs) · [fin-privacy.js](./fin-privacy.js) |
| Local and hosted backends | [server.cjs](./server.cjs) · [worker-entry.js](./worker-entry.js) · [local-cache.cjs](./local-cache.cjs) |
| Automated checks | [tests](./tests/) |
