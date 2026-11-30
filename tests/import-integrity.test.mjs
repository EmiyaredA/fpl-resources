import { test } from 'node:test';
import assert from 'node:assert/strict';
import { promises as fs } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { parse } from 'yaml';
import { unzipSync } from 'fflate';
import { safeFile } from '../tooling/catalog.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const digest = bytes => createHash('sha256').update(bytes).digest('hex');

test('原始导入基线保持完整，显式修订同时校验原版快照与当前文件', async () => {
  const report = JSON.parse(await fs.readFile(path.join(root, 'docs/imports/skills-inventory.json')));
  const revisions = JSON.parse(await fs.readFile(path.join(root, 'docs/imports/skill-revisions.json')));
  assert.equal(revisions.schema_version, 1);
  const revised = new Map(revisions.revisions.map(r => [r.id, r]));
  assert.equal(revised.size, revisions.revisions.length);
  assert.equal(report.unique_skills, 43);
  assert.equal(new Set(report.resources.map(r => r.id)).size, 43);
  for (const id of revised.keys()) assert.ok(report.resources.some(r => r.id === id));

  for (const resource of report.resources) {
    const base = path.join(root, resource.path);
    const meta = parse(await fs.readFile(path.join(base, 'resource.yaml'), 'utf8'));
    assert.equal(meta.status, 'draft');
    const revision = revised.get(resource.id);
    if (revision) {
      if (revision.preexisting_commit) assert.match(revision.preexisting_commit, /^[a-f0-9]{40}$/);
      else assert.notEqual(revision.version, revision.imported_version);
      assert.equal(meta.version, revision.version);
      assert.ok(revision.reason.trim());
      const bytes = await fs.readFile(await safeFile(root, revision.original_archive));
      assert.equal(digest(bytes), revision.original_archive_sha256);
      const original = unzipSync(bytes);
      const originalMeta = parse(Buffer.from(original['resource.yaml']).toString('utf8'));
      assert.equal(originalMeta.version, revision.imported_version);
      assert.deepEqual(Object.keys(original).sort(), [...resource.files.map(f => f.path), 'resource.yaml'].sort());
      for (const file of resource.files) {
        const bytes = original[file.path];
        assert.ok(bytes, `原版缺少文件: ${resource.id}/${file.path}`);
        assert.equal(bytes.length, file.size);
        assert.equal(digest(bytes), file.sha256, `原版: ${resource.id}/${file.path}`);
      }
      assert.deepEqual([...meta.files].sort(), revision.files.map(f => f.path).sort());
      for (const previous of revision.previous_versions ?? []) {
        const bytes = await fs.readFile(await safeFile(root, previous.archive));
        assert.equal(digest(bytes), previous.sha256, `历史包被覆盖: ${resource.id}@${previous.version}`);
        const files = unzipSync(bytes);
        assert.equal(parse(Buffer.from(files['resource.yaml']).toString('utf8')).version, previous.version);
        for (const file of previous.files) {
          assert.ok(files[file.path], `历史包缺少附件: ${resource.id}/${file.path}`);
          assert.equal(files[file.path].length, file.size);
          assert.equal(digest(files[file.path]), file.sha256);
        }
      }
      for (const preview of revision.previews ?? []) {
        const bytes = await fs.readFile(await safeFile(base, preview.path));
        assert.equal(bytes.length, preview.size);
        assert.equal(digest(bytes), preview.sha256);
      }
    }
    for (const file of revision?.files ?? resource.files) {
      assert.ok(meta.files.includes(file.path), `附件未登记: ${resource.id}/${file.path}`);
      const absolute = await safeFile(base, file.path);
      const bytes = await fs.readFile(absolute);
      assert.equal(bytes.length, file.size);
      assert.equal(digest(bytes), file.sha256, `${resource.id}/${file.path}`);
      assert.equal((await fs.stat(absolute)).mode & 0o111, file.mode & 0o111, `执行权限: ${resource.id}/${file.path}`);
    }
  }
  assert.equal(report.merges.length, 2);
});
