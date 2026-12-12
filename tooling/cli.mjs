import { promises as fs } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import http from 'node:http';
import { spawn } from 'node:child_process';
import { bundle } from './distribution.mjs';
import { scan, safeFile, archive, hash, publicItem, verifiedFile } from './catalog.mjs';
const root=fileURLToPath(new URL('../',import.meta.url));
const command=process.argv[2]||'serve';
let cachedScan, scanExpires=0;
async function readCatalog(){if(!cachedScan||Date.now()>scanExpires){scanExpires=Date.now()+2000;cachedScan=scan(root).catch(e=>{cachedScan=undefined;throw e;});}return cachedScan;}
async function describePackage(item){const bytes=await archive(root,item);return {url:`/api/resources/${item.id}/package`,sha256:hash(bytes),size:bytes.length};}
const arg=n=>{const i=process.argv.indexOf(n);return i<0?undefined:process.argv[i+1];};
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.pdf':'application/pdf','.mp4':'video/mp4','.webm':'video/webm','.mp3':'audio/mpeg','.wav':'audio/wav','.zip':'application/zip','.md':'text/plain; charset=utf-8','.yaml':'text/plain; charset=utf-8','.txt':'text/plain; charset=utf-8'};
async function sendResource(u, res, send, catalog) {
  if (u.pathname === '/api/source') {
    return send(JSON.stringify({...catalog.source, catalog:'/api/catalog'}));
  }
  if (u.pathname === '/api/catalog') {
    const items = [];
    for (const item of catalog.items) {
      items.push({...publicItem(item), package:await describePackage(item)});
    }
    return send(JSON.stringify({...catalog,items}));
  }
  const match = u.pathname.match(/^\/api\/resources\/([^/]+)(?:\/(file|package))?$/);
  const item = match && catalog.items.find(i => i.id === decodeURIComponent(match[1]));
  if (!item) {
    res.writeHead(404);
    return res.end();
  }
  if (!match[2]) return send(JSON.stringify(publicItem(item)));
  if (match[2] === 'package') {
    const zip = await archive(root,item);
    res.setHeader('Content-Disposition',`attachment; filename="${item.id}-${item.version}.zip"`);
    return send(zip,'application/zip');
  }
  const rel = u.searchParams.get('path');
  const entry = [...item.files, ...item.previews].find(f => f.path === rel);
  if (!entry) {
    res.writeHead(404);
    return res.end();
  }
  const bytes = await verifiedFile(root,item,entry);
  const type = mime[path.extname(rel)] || 'application/octet-stream';
  if (u.searchParams.has('download') || type === 'application/octet-stream') {
    res.setHeader('Content-Disposition','attachment');
  }
  return send(bytes,type);
}

async function serve(dev=false){const port=Number(arg('--port')||process.env.FPL_RESOURCE_PORT||9370);if(!Number.isInteger(port)||port<1||port>65535)throw Error('端口无效');const server=http.createServer(async(req,res)=>{try{res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; object-src 'none'; base-uri 'none'");if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);return res.end();}if(![ `127.0.0.1:${port}`,`localhost:${port}`].includes(req.headers.host)){res.writeHead(403);return res.end('Host not allowed');}const u=new URL(req.url,'http://localhost');const send=(data,type='application/json')=>{res.setHeader('Content-Type',type);res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Cache-Control','no-store');res.end(req.method==='HEAD'?undefined:data);};
 if (u.pathname.startsWith('/api/')) {
   const catalog = await readCatalog();
   try {
     return await sendResource(u, res, send, catalog);
   } catch (error) {
     // A changed or deleted file makes the scan unsafe to reuse.
     cachedScan = undefined;
     throw error;
   }
 }
 const base=path.join(root,'dist/dashboard');let rel=decodeURIComponent(u.pathname.slice(1))||'index.html';if(!path.extname(rel))rel='index.html';const file=await safeFile(base,rel);send(await fs.readFile(file),mime[path.extname(file)]||'application/octet-stream');
 }catch(e){res.removeHeader('Content-Disposition');res.writeHead(e.code==='ENOENT'?404:400,{'Content-Type':'application/json'});res.end(JSON.stringify({error:e.message}));}});await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(port,'127.0.0.1',resolve);});console.log(`FPL Resources http://127.0.0.1:${port}`);let child;if(dev){child=spawn(process.execPath,[path.join(root,'node_modules/vite/bin/vite.js'),'--config',path.join(root,'dashboard/vite.config.ts')],{stdio:'inherit',env:{...process.env,FPL_RESOURCE_PORT:String(port)}});child.on('exit',()=>server.close());}for(const s of ['SIGINT','SIGTERM'])process.on(s,()=>{child?.kill(s);server.close(()=>process.exit(0));});}
try {
  if (command === 'validate') {
    const catalog = await scan(root);
    for (const e of catalog.errors) console.error(`${e.file}: ${e.message}`);
    console.log(`${catalog.items.length} 个资源 · ${catalog.errors.length} 个错误`);
    process.exitCode = catalog.errors.length ? 1 : 0;
  } else if (command === 'pack' || command === 'export') {
    const withDashboard = command === 'export';
    const folder = withDashboard ? 'dist/export' : 'dist/distribution';
    const catalog = await bundle(root, path.join(root,folder), {
      release: process.argv.includes('--release'),
      withDashboard,
    });
    console.log(withDashboard ? '已导出静态看板 → dist/export' : `已打包 ${catalog.items.length} 个资源 → dist/distribution`);
  } else if (command === 'serve' || command === 'dev') {
    await serve(command === 'dev');
  } else {
    throw Error(`未知命令: ${command}`);
  }
} catch (e) {
  console.error(e.code === 'EADDRINUSE' ? '端口已占用，请指定 --port <端口>' : e.message);
  process.exitCode = 1;
}
