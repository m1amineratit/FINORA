const fs = require('node:fs');
const path = require('node:path');
const { createSourceArchive } = require('./source-archive.cjs');
const generated = path.join(__dirname, 'dist');
if(fs.existsSync(generated)){
  if(fs.lstatSync(generated).isSymbolicLink()||fs.realpathSync(generated)!==path.resolve(__dirname,'dist'))throw Error('Unsafe build output path');
  fs.rmSync(generated,{recursive:true});
}
const output = path.join(generated, 'client');
const assets = ['index.html', 'town.html', 'styles.css', 'art.js', 'engine.js', 'game.js', 'favicon.svg', 'bank.css', 'fin-privacy.js', 'bank.js', 'bank-favicon.svg', 'quest-world.svg', 'finn.svg', 'bank-data.js', 'bank-engine.js', 'quest-engine.js', 'bank-integration.js'];
fs.mkdirSync(output, { recursive: true });
for (const file of assets) fs.copyFileSync(path.join(__dirname, file), path.join(output, file));
createSourceArchive(path.join(output, 'downloads', 'little-town-source.zip'));
fs.copyFileSync(path.join(output,'downloads','little-town-source.zip'),path.join(output,'downloads','finora.zip'));
const modules=[['BankData','bank-data.js'],['BankEngine','bank-engine.js'],['QuestEngine','quest-engine.js'],['ScreenQuestion','fin-privacy.js'],['FinAnswer','fin-answer.cjs'],['AIService','ai-service.cjs']];
const aliases="const require=n=>({get './fin-answer.cjs'(){return FinAnswer},'./fin-privacy.js':ScreenQuestion,'./bank-data.js':BankData,'./bank-engine.js':BankEngine,'./quest-engine.js':QuestEngine}[n]);";
const bundle=modules.map(([name,file])=>`const ${name}=(()=>{const module={exports:{}};${['AIService','FinAnswer'].includes(name)?aliases:''}\n${fs.readFileSync(path.join(__dirname,file),'utf8')}\nreturn module.exports;})();`).join('\n')+'\n'+fs.readFileSync(path.join(__dirname,'worker-entry.js'),'utf8');
fs.mkdirSync(path.join(generated,'server'),{recursive:true});fs.writeFileSync(path.join(generated,'server','index.js'),bundle);
console.log(`Built ${assets.length} static game assets and the complete source download.`);
