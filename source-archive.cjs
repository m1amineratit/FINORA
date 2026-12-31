const fs = require('node:fs');
const path = require('node:path');
const { deflateRawSync } = require('node:zlib');

// Explicit source list keeps local records, credentials, and generated files out.
const sourceFiles = [
  '.gitignore', '.openai/hosting.json', 'README.md', 'package.json',
  'index.html', 'styles.css', 'art.js', 'engine.js', 'game.js', 'favicon.svg',
  'server.cjs', 'build.cjs', 'source-archive.cjs', 'tests/finance.test.cjs',
  'town.html', 'bank.css', 'bank.js', 'bank-favicon.svg', 'quest-world.svg', 'finn.svg', 'bank-data.js',
  'bank-engine.js', 'quest-engine.js', 'bank-integration.js', 'tests/bank.test.cjs',
  'GAME-CONTRACT.md', 'ai-service.cjs', 'fin-answer.cjs', 'fin-privacy.js', 'tests/fin-answer.test.cjs', 'local-cache.cjs', 'worker-entry.js', 'db/schema.ts', 'drizzle.config.ts', 'package-lock.json', 'tests/ai.test.cjs', 'drizzle/0000_light_fabian_cortez.sql', 'drizzle/meta/_journal.json', 'drizzle/meta/0000_snapshot.json',
];

function crc32(data) {
  let crc = 0xffffffff;
  for (const byte of data) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function createSourceArchive(destination) {
  const entries = [];
  const directory = [];
  let offset = 0;
  for (const file of sourceFiles) {
    const name = Buffer.from(`finora/${file}`);
    const data = fs.readFileSync(path.join(__dirname, file));
    const compressed = deflateRawSync(data);
    const checksum = crc32(data);
    const header = Buffer.alloc(30);
    header.writeUInt32LE(0x04034b50, 0);
    header.writeUInt16LE(20, 4);
    header.writeUInt16LE(0x0800, 6); // UTF-8 filenames.
    header.writeUInt16LE(8, 8); // Deflate.
    header.writeUInt16LE(33, 12); // Fixed 1980-01-01 date for reproducible archives.
    header.writeUInt32LE(checksum, 14);
    header.writeUInt32LE(compressed.length, 18);
    header.writeUInt32LE(data.length, 22);
    header.writeUInt16LE(name.length, 26);
    entries.push(header, name, compressed);

    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50, 0);
    central.writeUInt16LE(20, 4);
    header.copy(central, 6, 4, 30);
    central.writeUInt32LE(offset, 42);
    directory.push(central, name);
    offset += header.length + name.length + compressed.length;
  }
  const directoryData = Buffer.concat(directory);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(sourceFiles.length, 8);
  end.writeUInt16LE(sourceFiles.length, 10);
  end.writeUInt32LE(directoryData.length, 12);
  end.writeUInt32LE(offset, 16);
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  fs.writeFileSync(destination, Buffer.concat([...entries, directoryData, end]));
}

module.exports = { createSourceArchive };
