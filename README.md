<div align="center">
  <img src="./quest-world.svg" alt="The Money Quest island in Finora" width="220">
  <h1>Finora · Money Quest</h1>
  <p>Can you guess how much 17 coffee purchases added up to last month?</p>
  <p>
    <a href="https://little-town-game.amineratit6.chatgpt.site/"><strong>Open the live demo</strong></a>
    &nbsp; · &nbsp;
    <a href="https://little-town-game.amineratit6.chatgpt.site/#quest">Explore Money Quest</a>
    &nbsp; · &nbsp;
    <a href="#missions-and-rewards">Missions and rewards</a>
    &nbsp; · &nbsp;
    <a href="#run-locally">Run locally</a>
  </p>
</div>

Finora is a mobile banking prototype for exploring spending habits. **Money Quest** turns a month of transactions into a 2D town. Visit a building, predict the total, then check your guess against the purchases behind it. **Ask Fin** answers follow-up questions and compares hypothetical changes using the same ledger.

The demo uses 48 fictional transactions from August 2026. No sign-in or bank connection is required.

## Try it in two minutes

1. On **Home**, select **Play Money Quest** and visit the **Coffee Shop**. Guess the monthly total, then open **See all 17 transactions** to check the result.
2. Return to the discovery and tap **Ask Fin**. Try *Which coffee shop did I visit most?* Then ask *How did my coffee spending compare with July?* July has category totals only.
3. Select **Try a simulation** and set the slider to 20%. Choose **Explain this with Fin** to ask about that exact scenario. **Back** restores the slider value.
4. Close the tool, choose **I see the pattern**, then follow **Next discovery** through delivery and dining. Finish the path to earn the **Money Detective** badge.
5. Visit **Rewards** in town and claim a demo coupon. Return to the bank’s [Rewards page](https://little-town-game.amineratit6.chatgpt.site/#rewards) to see the same coupon and XP balance.

<details>
<summary>Reveal the coffee total and the simulation</summary>

The 17 coffee purchases total **AED 487**. Reducing that category by 20% would leave an extra **AED 97.40** for the month, assuming all other amounts stay fixed.

| August figures | Recorded | Simulated |
| --- | ---: | ---: |
| Coffee | AED 487.00 | AED 389.60 |
| Total expenses | AED 9,227.00 | AED 9,129.60 |
| Income | AED 12,000.00 | AED 12,000.00 |
| Monthly surplus | AED 2,773.00 | AED 2,870.40 |

Moving the slider only changes the preview. Selecting **Finish simulation mission** earns 10 XP once, regardless of the amount you choose.

</details>

## Explore the town

Finora opens on the bank dashboard. Inside Money Quest, **Ask Fin**, **Financial insights**, simulations and rewards open over the existing map. Close a tool to resume the same discovery without moving your character. The [banking companion](https://little-town-game.amineratit6.chatgpt.site/#companion) remains available outside the game.

| Location | What to try |
| --- | --- |
| Money Hub | Open **Financial insights**. Compare income, expenses and surplus, then select a category to inspect its transactions. |
| Coffee Shop | Predict the total, compare July with August and ask Fin about repeat purchases. |
| Restaurant | Switch between **Food delivery** and **Restaurants**. Simulate a change to either category. |
| Market | Compare grocery and shopping totals separately. Check the purchases behind each one. |
| Academy | Pick a topic, answer a personalized quiz and read the explanation. |
| Savings House | Select **Set a goal**. A monthly deposit of AED 500 leaves AED 2,273 unallocated in August and totals AED 6,000 after 12 equal deposits without interest. |
| Rewards | Check unlocked offers, eligibility, expiry dates, saved coupons and your badge. |

## Missions and rewards

The mission prompt below the map points to your next discovery. The three main discoveries earn **170 XP** in total. Each prediction earns 25 XP, each reflection earns 15 XP and finishing the path earns 50 XP. Each first building visit adds 5 XP.

Open **Missions** for five optional activities. Each awards **10 XP once**, for up to **50 bonus XP**. Correct and incorrect guesses earn the same amount.

| Bonus mission | Objective |
| --- | --- |
| Delivery detective | Compare delivery spending with dining out. |
| Where did it go? | Identify the largest discretionary spending category. |
| Pattern hunter | Count the expenses marked as recurring. |
| Future explorer | Complete a spending or savings simulation. |
| Academy quiz | Answer a learning question on any available topic. |

**Reward unlocks** depend on completing discoveries. The first unlocks a demo merchant coupon, the second unlocks a transport offer, and finishing all three unlocks a bonus loyalty opportunity. Bonus missions and simulated savings do not change eligibility. Claiming a demo coupon costs no XP. All offers are illustrative and XP has no cash value.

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

Moving a simulation slider runs the financial engine locally. Only **Explain this with Fin** requests a generated explanation for that scenario. The ledger stays unchanged.

Quest generation uses aggregated statistics. Ask Fin also sends the screened question and a short description of the active topic. For the coffee shop example, the server counts repeat visits and inserts the merchant name after validating the response. The model receives a placeholder and the visit count. The financial summary excludes customer identity, account identifiers and individual transaction records. Use fictional details in prompts.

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
