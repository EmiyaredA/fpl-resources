import { promises as fs } from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { parse } from 'yaml';
import { zipSync } from 'fflate';
export const hash = b => createHash('sha256').update(b).digest('hex');
const types = ['skill','workflow','template','preset','asset','integration','bundle'];
const forbidden = /(^|\/)(\.git|node_modules|\.runtime|\.local|\.env[^/]*|credentials?[^/]*|[^/]*\.(pem|key))($|\/)/i;
export async function safeFile(base, relative) {
 if(typeof relative!=='string'||!relative||relative.includes('\\')||path.isAbsolute(relative)||relative.split('/').some(x=>!x||x==='.'||x==='..')||forbidden.test(relative)) throw Error(`不允许的文件路径: ${relative}`);
 let at=base; for(const part of relative.split('/')) {at=path.join(at,part);const st=await fs.lstat(at);if(st.isSymbolicLink())throw Error(`不允许符号链接: ${relative}`);}
 const st=await fs.stat(at);if(!st.isFile())throw Error(`需要普通文件: ${relative}`);return at;
}
async function discover(dir) {const out=[];for(const d of (await fs.readdir(dir,{withFileTypes:true})).sort((a,b)=>a.name.localeCompare(b.name))){if(d.name.startsWith('.')||['node_modules','dist','dashboard','tooling','tests','docs'].includes(d.name))continue;const p=path.join(dir,d.name);if(d.isSymbolicLink())throw Error(`资源目录不允许符号链接: ${p}`);if(d.isDirectory())out.push(...await discover(p));else if(d.name==='resource.yaml')out.push(p);}return out;}
export async function scan(root) {
 const source=JSON.parse(await fs.readFile(path.join(root,'source.json'),'utf8'));const items=[],errors=[];
 for(const file of await discover(root)) {try {
 const manifest = await fs.readFile(file);
 const r = parse(manifest.toString('utf8'));
 const base=path.dirname(file);const fail=m=>{throw Error(m);};
 for(const k of ['id','name','version','description','license','entry','format'])if(typeof r[k]!=='string'||!r[k].trim())fail(`缺少字段 ${k}`);
 if(!/^[a-z0-9]+(?:[.-][a-z0-9]+)*$/.test(r.id))fail('id 格式无效');
 if(!/^\d+\.\d+\.\d+(?:-[a-z0-9.-]+)?$/.test(r.version))fail('version 需要语义版本');
 if(!types.includes(r.type))fail('不支持的资源类型');
 for(const key of ['tags','targets'])if(r[key]!==undefined&&(!Array.isArray(r[key])||r[key].some(x=>typeof x!=='string')))fail(`${key} 需要字符串列表`);
 if(r.previews!==undefined&&!Array.isArray(r.previews))fail('previews 需要列表');
 if(r.dependencies!==undefined&&(!Array.isArray(r.dependencies)||r.dependencies.some(d=>!d||typeof d.id!=='string'||typeof d.version!=='string')))fail('dependencies 需要 id/version 列表');
 if(!['draft','published'].includes(r.status))fail('status 需要 draft 或 published');
 if(!Array.isArray(r.files)||!r.files.length||r.files.some(x=>typeof x!=='string')||new Set(r.files).size!==r.files.length)fail('files 需要非空且无重复文件列表');
 if(!r.files.includes(r.entry))fail('entry 必须在 files 中');
 const files=[];for(const rel of [...r.files].sort()){const data=await fs.readFile(await safeFile(base,rel));if(data.length>64*1024*1024)fail(`文件超过首版 64 MiB 限制: ${rel}`);files.push({path:rel,size:data.length,sha256:hash(data)});}
 const content_sha256=hash(JSON.stringify(files));
 if(r.type==='skill'){const skill=parse((await fs.readFile(await safeFile(base,'SKILL.md'),'utf8')).split('---')[1]||'');if(!skill?.name||!skill?.description)fail('Skill 缺少 name / description');}
 const previews=[];for(const p of r.previews||[]){if(!['image','pdf','video','audio'].includes(p.kind))fail('预览类型不支持');const data=await fs.readFile(await safeFile(base,p.path));previews.push({...p,size:data.length,sha256:hash(data)});}
 if(r.status==='published'&&r.license==='LicenseRef-Unknown')fail('许可未知的内容不能发布');
 if(items.some(i=>i.id===r.id))fail('资源 ID 重复');
 items.push({...r,manifest_sha256:hash(manifest),source_id:source.source_id,files,previews,content_sha256,preview_status:!previews.length?'missing':r.preview_content_sha256===content_sha256?'current':'stale',base:path.relative(root,base).split(path.sep).join('/')});
 }catch(e){errors.push({file:path.relative(root,file),message:e.message});}}
 for(const r of items){for(const dep of r.dependencies||[]){if(!items.some(i=>i.id===dep.id&&i.version===dep.version))errors.push({file:r.base+'/resource.yaml',message:`依赖缺失或版本不匹配: ${dep.id}@${dep.version}`});}}
 const byId=new Map(items.map(i=>[i.id,i]));const visit=(id,stack=[])=>{if(stack.includes(id))throw Error('依赖循环: '+[...stack,id].join(' → '));for(const d of byId.get(id)?.dependencies||[])if(byId.has(d.id))visit(d.id,[...stack,id]);};try{for(const r of items)visit(r.id);}catch(e){errors.push({file:'dependencies',message:e.message});}
 return {source,revision:hash(JSON.stringify(items)),items,errors};
}
// Read from the catalog root so every path component, including the resource
// directory, is checked again if the scan came from the dashboard cache.
export async function verifiedFile(root, item, file) {
  const relative = item.base ? item.base + '/' + file.path : file.path;
  const bytes = await fs.readFile(await safeFile(root, relative));
  if (hash(bytes) !== file.sha256) {
    throw new Error(`资源文件已变化，请重新扫描：${relative}`);
  }
  return bytes;
}

// Keep just one resource in memory. ZIP and static export share the same bytes.
export async function readPackage(root, item) {
  const manifest = {path: 'resource.yaml', sha256: item.manifest_sha256};
  const files = new Map();
  for (const entry of [manifest, ...item.files, ...item.previews]) {
    const previous = files.get(entry.path);
    if (previous) {
      if (hash(previous) !== entry.sha256) throw Error(`文件声明不一致，请重新扫描：${entry.path}`);
      continue;
    }
    files.set(entry.path, await verifiedFile(root, item, entry));
  }
  const sorted = [...files].sort(([a],[b]) => a.localeCompare(b));
  const entries = sorted.map(([name, bytes]) => [
    name, [new Uint8Array(bytes.buffer, bytes.byteOffset, bytes.byteLength), {mtime: new Date('2020-01-01T00:00:00Z')}],
  ]);
  const zip = Buffer.from(zipSync(Object.fromEntries(entries), {level: 6}));
  return {zip, files};
}

export async function archive(root, item) {
  return (await readPackage(root, item)).zip;
}

export function publicItem(item) {
  const {base, manifest_sha256, ...rest} = item;
  return rest;
}
