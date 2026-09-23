const fs = require('node:fs');
const path = require('node:path');
const { createSourceArchive } = require('./source-archive.cjs');
const output = path.join(__dirname, 'dist');
const assets = ['index.html', 'town.html', 'styles.css', 'art.js', 'engine.js', 'game.js', 'favicon.svg', 'bank.css', 'bank.js', 'bank-favicon.svg', 'bank-data.js', 'bank-engine.js', 'quest-engine.js', 'bank-integration.js'];
fs.mkdirSync(output, { recursive: true });
for (const file of assets) fs.copyFileSync(path.join(__dirname, file), path.join(output, file));
createSourceArchive(path.join(output, 'downloads', 'little-town-source.zip'));
console.log(`Built ${assets.length} static game assets and the complete source download.`);
