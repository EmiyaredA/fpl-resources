import { promises as fs } from 'node:fs';
import path from 'node:path';
import { hash, publicItem, readPackage, scan } from './catalog.mjs';

async function checkExisting(dest, digest) {
  let bytes;
  try {
    bytes = await fs.readFile(dest);
  } catch (error) {
    if (error.code === 'ENOENT') return;
    throw error;
  }
  if (hash(bytes) !== digest) {
    throw Error(`固定版本包已存在且内容不同，请提升资源版本: ${path.basename(dest)}`);
  }
}

// Prepare every item before publishing any package or catalog. Old versions
// stay available. A concurrent writer cannot replace a version we just checked.
async function stagePackages(root, out, stage, items, withDashboard) {
  const result = [];
  for (const item of items) {
    const {zip, files} = await readPackage(root, item);
    const url = `packages/${item.id}-${item.version}.zip`;
    const sha256 = hash(zip);
    await checkExisting(path.join(out,url), sha256);
    await fs.writeFile(path.join(stage,url), zip);
    if (withDashboard) {
      for (const entry of [...item.files, ...item.previews]) {
        const dest = path.join(stage,'content',item.id,entry.path);
        await fs.mkdir(path.dirname(dest), {recursive:true});
        await fs.writeFile(dest, files.get(entry.path));
      }
    }
    result.push({...publicItem(item), package:{url, sha256, size:zip.length}});
  }
  return result;
}

async function publishPackages(stage, out, items) {
  await fs.mkdir(path.join(out,'packages'), {recursive:true});
  for (const {package:{url, sha256}} of items) {
    const dest = path.join(out,url);
    try {
      await fs.link(path.join(stage,url), dest);
    } catch (error) {
      if (error.code !== 'EEXIST') throw error;
      await checkExisting(dest, sha256);
    }
  }
}

export async function bundle(root, out, {release=false, withDashboard=false}={}) {
  const c = await scan(root);
  if (c.errors.length) throw Error(JSON.stringify(c.errors));
  if (release && c.items.some(i => i.status !== 'published' || i.license === 'LicenseRef-Unknown' || i.preview_status === 'stale')) {
    throw Error('发布需要许可明确、已发布状态及有效预览；当前仍有草稿');
  }
  await fs.mkdir(out, {recursive:true});
  const stage = await fs.mkdtemp(path.join(out,'.bundle-'));
  try {
    await fs.mkdir(path.join(stage,'packages'));
    const items = await stagePackages(root, out, stage, c.items, withDashboard);
    const catalog = {schema_version:c.source.schema_version, source_id:c.source.source_id,
      revision:c.revision, local_only:!release, items};
    await fs.writeFile(path.join(stage,'catalog.json'), JSON.stringify(catalog,null,2));
    await fs.writeFile(path.join(stage,'source.json'), JSON.stringify(c.source,null,2));
    if (withDashboard) {
      await fs.cp(path.join(root,'dist/dashboard'),path.join(stage,'dashboard'),{recursive:true});
      await fs.writeFile(path.join(stage,'api.json'), JSON.stringify({...c,items:c.items.map(publicItem)}));
    }
    await publishPackages(stage, out, items);
    if (withDashboard) {
      await fs.cp(path.join(stage,'dashboard'),out,{recursive:true});
      await fs.mkdir(path.join(out,'api/resources'),{recursive:true});
      if (items.length) await fs.cp(path.join(stage,'content'),path.join(out,'content'),{recursive:true});
      await fs.rename(path.join(stage,'api.json'),path.join(out,'api/catalog.json'));
    }
    await fs.rename(path.join(stage,'catalog.json'),path.join(out,'catalog.json'));
    await fs.rename(path.join(stage,'source.json'),path.join(out,'source.json'));
    return c;
  } finally {
    await fs.rm(stage, {recursive:true,force:true});
  }
}
