import {test} from 'node:test';
import assert from 'node:assert/strict';
import {promises as fs} from 'node:fs';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {parse} from 'yaml';
const root=fileURLToPath(new URL('../',import.meta.url));
test('导入清单中每个原件的字节、哈希及执行权限完整保留',async()=>{const report=JSON.parse(await fs.readFile(path.join(root,'docs/imports/skills-inventory.json')));assert.equal(report.unique_skills,43);assert.equal(new Set(report.resources.map(r=>r.id)).size,43);for(const r of report.resources){const meta=parse(await fs.readFile(path.join(root,r.path,'resource.yaml'),'utf8'));assert.equal(meta.status,'draft');for(const f of r.files){assert.ok(meta.files.includes(f.path),`附件未登记: ${r.id}/${f.path}`);const p=path.join(root,r.path,f.path),b=await fs.readFile(p);assert.equal(b.length,f.size);assert.equal(createHash('sha256').update(b).digest('hex'),f.sha256,`${r.id}/${f.path}`);assert.equal((await fs.stat(p)).mode&0o111,f.mode&0o111,`执行权限: ${r.id}/${f.path}`);}}assert.equal(report.merges.length,2);});
