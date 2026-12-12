import { test } from 'node:test';
import assert from 'node:assert/strict';
import { promises as fs } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { scan, safeFile, archive, hash } from '../tooling/catalog.mjs';
import { unzipSync } from 'fflate';
import { bundle } from "../tooling/distribution.mjs";
async function fixture(t){const root=await fs.mkdtemp(path.join(os.tmpdir(),'fpl-resource-'));t.after(()=>fs.rm(root,{recursive:true,force:true}));await fs.writeFile(path.join(root,'source.json'),JSON.stringify({source_id:'test',schema_version:'0.1-draft'}));const d=path.join(root,'skills/example');await fs.mkdir(d,{recursive:true});await fs.writeFile(path.join(d,'README.md'),'# Example');const meta={id:'example',name:'Example',type:'template',version:'1.0.0',description:'A test',license:'MIT',status:'draft',format:'example',entry:'README.md',files:['README.md'],previews:[]};const write=()=>fs.writeFile(path.join(d,'resource.yaml'),JSON.stringify(meta));await write();return {root,d,meta,write};}
test('声明之外和越界文件不允许，符号链接不允许',async t=>{const {d}=await fixture(t);await assert.rejects(safeFile(d,'../source.json'));await assert.rejects(safeFile(d,'.env'));await fs.symlink('/etc/hosts',path.join(d,'link'));await assert.rejects(safeFile(d,'link'));});
test('缺少入口、重复身份、未知发布许可与依赖失败均有诊断',async t=>{const {root,d,meta,write}=await fixture(t);meta.entry='missing';await write();assert.match((await scan(root)).errors[0].message,/entry/);meta.entry='README.md';meta.status='published';meta.license='LicenseRef-Unknown';await write();assert.match((await scan(root)).errors[0].message,/许可/);meta.status='draft';meta.dependencies=[{id:'missing',version:'1.0.0'}];await write();assert.match((await scan(root)).errors[0].message,/依赖/);delete meta.dependencies;await write();await fs.cp(d,path.join(root,'templates/duplicate'),{recursive:true});assert.match((await scan(root)).errors[0].message,/重复/);});
test('预览与内容关联，内容变化标记过期；ZIP 固定且完整',async t=>{const {root,d,meta,write}=await fixture(t);await fs.writeFile(path.join(d,'preview.png'),'test');meta.previews=[{path:'preview.png',kind:'image'}];await write();let c=await scan(root);assert.equal(c.items[0].preview_status,'stale');meta.preview_content_sha256=c.items[0].content_sha256;await write();c=await scan(root);assert.equal(c.items[0].preview_status,'current');const a=await archive(root,c.items[0]);assert.equal(hash(a),hash(await archive(root,c.items[0])));assert.deepEqual(Object.keys(unzipSync(a)).sort(),['README.md','preview.png','resource.yaml']);await fs.writeFile(path.join(d,'README.md'),'changed');assert.equal((await scan(root)).items[0].preview_status,'stale');});
test('资源依赖循环有诊断',async t=>{const {root,meta,write}=await fixture(t);meta.dependencies=[{id:'example',version:'1.0.0'}];await write();assert.match((await scan(root)).errors[0].message,/循环/);});

test('归档拒绝扫描后发生的内容、预览与原始清单变化', async t => {
  const {root,d,meta,write} = await fixture(t);
  meta.previews = [{path:'preview.png',kind:'image'}];
  await write();
  await fs.writeFile(path.join(d,'preview.png'),'image');
  const {items:[item]} = await scan(root);
  const original = await archive(root,item);
  for (const [file,changed] of [
    ['README.md','# EXAMPLE'],
    ['preview.png','IMAGE'],
    ['resource.yaml',JSON.stringify({...meta,license:'LicenseRef-Unknown'})],
    ['resource.yaml',JSON.stringify(meta)+'\n'],
  ]) {
    const target = path.join(d,file);
    const previous = await fs.readFile(target);
    await fs.writeFile(target,changed);
    await assert.rejects(archive(root,item), /重新扫描/);
    await fs.writeFile(target,previous);
  }
  assert.deepEqual(await archive(root,item),original);
  await fs.unlink(path.join(d,'README.md'));
  await assert.rejects(archive(root,item),{code:'ENOENT'});
});

test('静态看板、归档和摘要一致，同版本冲突不更新目录或提前写入新包', async t => {
  const {root,d,meta,write} = await fixture(t);
  const dashboard = path.join(root,'dist/dashboard');
  const out = path.join(root,'dist/export');
  const options = {withDashboard:true};
  await fs.mkdir(dashboard,{recursive:true});
  await fs.writeFile(path.join(dashboard,'index.html'),'fixture');
  await fs.writeFile(path.join(d,'preview.png'),'preview');
  meta.previews = [{path:'preview.png',kind:'image'}];
  await write();
  await bundle(root,out,options);
  await bundle(root,out,options);
  const oldCatalog = await fs.readFile(path.join(out,'catalog.json'),'utf8');
  const {items:[item]} = JSON.parse(oldCatalog);
  const zip = await fs.readFile(path.join(out,item.package.url));
  assert.equal(item.package.sha256,hash(zip));
  assert.equal('manifest_sha256' in item,false);
  const entries = unzipSync(zip);
  for (const file of [...item.files,...item.previews]) {
    const content = await fs.readFile(path.join(out,'content',item.id,file.path));
    assert.equal(hash(content),file.sha256);
    assert.equal(hash(entries[file.path]),file.sha256);
  }
  const first = path.join(root,'bundles/first');
  await fs.cp(d,first,{recursive:true});
  await fs.writeFile(path.join(first,'resource.yaml'),JSON.stringify({...meta,id:'first'}));
  await fs.writeFile(path.join(d,'README.md'),'replacement');
  await assert.rejects(bundle(root,out,options), /固定版本包/);
  assert.equal(await fs.readFile(path.join(out,'catalog.json'),'utf8'),oldCatalog);
  assert.deepEqual(await fs.readdir(path.join(out,'packages')),['example-1.0.0.zip']);
  assert.deepEqual(await fs.readFile(path.join(out,item.package.url)),zip);
  assert.equal(await fs.readFile(path.join(out,'content/example/README.md'),'utf8'),'# Example');
  assert.ok(!(await fs.readdir(out)).some(f=>f.startsWith('.bundle-')));
});
