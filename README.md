# Little Town

A playable, mobile-first 2D town prototype based on the supplied screen design.

## Play

Hosted address: https://little-town-game.amineratit6.chatgpt.site

Open `index.html` in a modern browser. No installation or build is needed.

For a consistent local address and saved progress, use Node.js 18 or later:

```sh
npm start
```

Open http://localhost:4173. The local server listens only on your computer.

## Game loop

- Tap a building. The player follows the connected roads and opens its activity on arrival.
- Tap any part of the map to walk to the nearest path.
- **Town Hub / Quests:** finish three daily tasks for 180 coins and 80 XP.
- **Market:** buy a produce basket for 30 coins.
- **Restaurant:** deliver a basket for 60 coins and 20 XP.
- **Academy:** answer three questions per day, each worth 40 coins and 50 XP. Incorrect answers can be retried.
- **Coffee Shop:** start a 15-second brew, then collect 20 coins and 10 XP. Brewing continues while another building is open or the page is closed.
- **Savings House:** move coins between wallet and savings. Save 100 coins to unlock a badge.
- **Rewards Shop:** claim a daily gift of 100 coins and 25 XP.
- **Profile:** view your level, streak, visits and four achievement badges; toggle reward sounds.

Each 200 XP earns a level. Daily activities reset at local midnight. Consecutive days of visiting advance the streak; missing a day resets it. Progress is stored automatically in this browser. A different browser, URL origin, or cleared browser storage starts a separate save.

## Project

- `index.html`: accessible interface and dialog structure.
- `styles.css`: responsive layout, flat building artwork, animation and reduced-motion support.
- `art.js`: original SVG icons and character artwork.
- `game.js`: world illustration, road-following animation, panels, audio and persistence.
- `engine.js`: game rules, save validation, daily rollover and pathfinding.
- `server.cjs`: optional dependency-free local server.
- `tests/engine.test.cjs`: gameplay and road-network tests.

Run checks with `npm test`.

Run `npm run build` to create the six deployable static files in `dist/`. The Sites project and static output directory are configured in `.openai/hosting.json`. Only the built game files are served publicly; the local development server and tests are not deployed as public assets.

This version is a local, single-player prototype. It has no account system, backend, multiplayer, payments, or cloud saves. Currency and progress are stored on the device and are editable by the player. Production accounts or shared economies would need server-side state and validation.

The interface is implemented as responsive HTML, CSS and SVG. The generated design image is a visual reference; the playable map consists of individual interactive elements.
