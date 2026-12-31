# Finora Money Quest integration contract (v1)

The original game remains at `town.html`. Its map geometry, art, movement, building locations, and standalone spending features remain intact. `index.html` is the banking shell. Only `town.html?embed=bank` enables the banking adapter. The original save key is not read into banking progress or overwritten by embedded sessions.

## Boundaries

`bank-data.js` → `bank-engine.js` → `quest-engine.js` → `bank-integration.js` → existing `game.js`.

All financial amounts are integer **fils**, never floating-point AED. Divide by 100 for display. The deterministic engine owns income, expenses, account reconciliation, category totals/counts/shares, recurring items, comparisons, and evidence IDs. Provider output never defines these numbers.

## Launch protocol

The same-origin iframe sends `{type: 'finora:ready'}`. The shell replies with `{type: 'finora:context', context}`. Each message receiver checks both the sender window and exact origin. The shell issues a new random `sessionId` for every launch and rejects events from other sessions. This is module isolation for a fictional client-side prototype, not a production trust boundary or authentication mechanism.

The context contains `version: 1`, `sessionId`, `amount_unit: 'fils'`, `currency: 'AED'`, `period`, `periodLabel`, `player` (name, XP, level), `financial_state`, `categories`, `personalized_content`, `progress`, and the fictional expense `transactions` used for evidence. `QuestEngine.context` is the authoritative constructor.

The Market covers groceries and shopping. Coffee Shop maps to coffee. Restaurant presents food delivery and restaurant dining separately. Money Hub includes every expense. Academy hosts learning quizzes by topic. Savings House explains the computed surplus and simulates a monthly savings goal.

## Events

The game sends `{type: 'finora:event', sessionId, payload}`. Supported payloads:

```js
{event: 'quest_started'}
{event: 'question_answered', question_id: 'coffee-awareness', answer: 25000}
{event: 'learning_card_viewed', question_id: 'coffee-awareness'}
{event: 'area_completed', area: 'coffee'}
{event: 'activity_completed', activity: 'dining', answer: 'delivery'}
{event: 'quest_completed'}
```

The shell validates the question and offered answer, orders reflection after a prediction, deduplicates events, and computes rewards itself. The game cannot supply an XP amount. The shell returns updated context after each accepted event. Three guesses earn 75 XP, three reflections earn 45 XP, and completion earns 50 XP. Accuracy does not affect the reward. Exploring a unique area earns 5 XP. Replaying cannot duplicate rewards for this fixed August quest.

The embedded adapter requests tools with `{type: 'finora:bank-navigation', sessionId, route, category}`. The shell allows companion, simulate, stats, transactions, rewards, complete and privacy. It validates the category and opens a modal while the game stays mounted. The shell can send `finora:command` with the session ID and an action of `map` or `next`. Only an explicit exit or navigation away unloads the map.

The context includes optional missions, completed activities and a count of unclaimed quest offers. The shell validates each activity against the ledger, supported scenarios or quiz choices and grants 10 XP once per activity. None affects coupon eligibility. The same save is used by both views.

In-game Ask Fin uses the existing `/api/ask` endpoint. A new building conversation starts with a topic descriptor. A merchant-frequency question can use the leading category merchant's visit count. The server substitutes the matching name after validating the response. The provider receives a placeholder and count. Slider changes call the local financial engine only.

## Personalization boundary

QuestEngine.load fetches the existing server's /api/money-quest endpoint. Server-side ai-service.cjs calculates context from the shared banking modules. Only QuestEngine.contentInput aggregates go to OpenAI; this is separate from the richer, same-origin game context containing transaction evidence.

The service validates strict packs and returns {source, status, fingerprint, cache, questions}. Every question retains engine-owned id, actual, count, choices, evidenceIds and category. Generated fields are title, question, learning, explanation and ai (learning_card, mcq, awareness_message, mission, next_topic). Only exact verified category-bound count phrases are accepted from model numeric text; verified facts are substituted by the backend. The browser checks amounts/choices again and HTML-escapes all generated text. The existing adapter supplies content to the same panels, missions and insight area.

All three packs share one API call and one durable cache entry keyed by relevant financial context, model and contract version. D1 leases, cooldown and attempt cap prevent repeat costs. Any failure returns deterministic content with the same shape; only source/status labels change. No credentials or provider errors are returned.

XP is progress only. QuestEngine.eligible determines illustrative offer unlocks from completed discoveries. QuestEngine.redeem generates an unusable local coupon once, with no XP debit or banking mutation. Client-owned completion is a prototype, not a real bank reward authorization system.

## Demo data and persistence

The fixed period is August 2026, with a fictional as-of date of 1 September and payment due on 9 September (8 days). Forty-eight transactions comprise one income and 47 expenses. July comparisons use an explicit fictional aggregate snapshot; they are not generated by a model. Credit balance is a separate prior statement, not a second count of current-account expenses.

The original `little-town.finance.v2` save remains separate from `finora.moneyquest.demo.v1`. The latter stores only local demo progression, vouchers, and card controls. No real banking input, synchronization, or payments exist.
