'use strict';
const fs=require('node:fs'),path=require('node:path');
function openCache(){
  const {DatabaseSync}=require('node:sqlite');
  fs.mkdirSync(path.join(__dirname,'.local'),{recursive:true});
  const db=new DatabaseSync(path.join(__dirname,'.local','ai-cache.sqlite'));
  db.exec('CREATE TABLE IF NOT EXISTS local_migrations (name TEXT PRIMARY KEY)');
  for(const name of fs.readdirSync(path.join(__dirname,'drizzle')).filter(n=>n.endsWith('.sql')).sort()){
    if(!db.prepare('SELECT name FROM local_migrations WHERE name=?').get(name)){
      db.exec('BEGIN');try{db.exec(fs.readFileSync(path.join(__dirname,'drizzle',name),'utf8'));db.prepare('INSERT INTO local_migrations VALUES (?)').run(name);db.exec('COMMIT');}catch(e){db.exec('ROLLBACK');throw e;}
    }
  }
  return {prepare(sql){return {bind(...args){return {async first(){return db.prepare(sql).get(...args)||null;},async run(){return db.prepare(sql).run(...args);}};}};}};
}
module.exports={openCache};
