const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
require('./build.cjs');
const root = path.join(__dirname,'dist','client');
const AI=require('./ai-service.cjs');
let cache;try{cache=new AI.SqlCache(require('./local-cache.cjs').openCache());}catch{console.warn('AI cache unavailable; using deterministic lessons.');}
const port = Number(process.env.PORT || 4173);
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json; charset=utf-8', '.zip': 'application/zip' };
http.createServer(async (req,res) => {
  let pathname;
  try { pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname); } catch { res.writeHead(400); return res.end('Bad request'); }
  if(pathname.startsWith('/api/')){
    try{const response=await AI.handle(new Request(`http://${req.headers.host}${req.url}`,{method:req.method,headers:req.headers,...(req.method==='POST'?{body:req,duplex:'half'}:{})}),process.env,cache);res.writeHead(response.status,Object.fromEntries(response.headers));return res.end(await response.text());}catch{res.writeHead(503,{'Content-Type':'application/json'});return res.end('{"error":"Service unavailable"}');}
  }
  const target = path.resolve(root, '.' + (pathname === '/' ? '/index.html' : pathname));
  if (!target.startsWith(root + path.sep)) { res.writeHead(403); return res.end('Forbidden'); }
  fs.readFile(target, (error,data) => {
    if (error) { res.writeHead(404); return res.end('Not found'); }
    res.writeHead(200, { 'Content-Type': types[path.extname(target)] || 'application/octet-stream', 'Cache-Control': 'no-cache', 'X-Content-Type-Options': 'nosniff' }); res.end(data);
  });
}).listen(port, '127.0.0.1', () => console.log(`Finora is running at http://localhost:${port}`));
