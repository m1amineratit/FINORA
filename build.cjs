const fs = require('node:fs');
const path = require('node:path');
const output = path.join(__dirname, 'dist');
const assets = ['index.html', 'styles.css', 'art.js', 'engine.js', 'game.js', 'favicon.svg'];
fs.mkdirSync(output, { recursive: true });
for (const file of assets) fs.copyFileSync(path.join(__dirname, file), path.join(output, file));
console.log(`Built ${assets.length} static game assets.`);
