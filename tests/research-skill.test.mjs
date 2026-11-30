import { test } from 'node:test';
import assert from 'node:assert/strict';
import { promises as fs } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { unzipSync } from 'fflate';
import { parse } from 'yaml';
import { scan, archive, hash } from '../tooling/catalog.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const prefix = 'skills/thought-workshop/research-to-document/';

test('总包与独立调研包的报告、模板及引用附件完全一致', async () => {
  const catalog = await scan(root);
  assert.deepEqual(catalog.errors, []);
  const leaf = catalog.items.find(r => r.id === 'research-to-document');
  const parent = catalog.items.find(r => r.id === 'future-props-lab-automation');
  assert.equal(leaf.version, '0.2.2');
  assert.equal(parent.version, '0.2.2');
  const leafZip = unzipSync(await archive(root, leaf));
  const parentZip = unzipSync(await archive(root, parent));
  for (const file of leaf.files) {
    assert.ok(parentZip[prefix + file.path], `总包遗漏: ${file.path}`);
    assert.equal(hash(leafZip[file.path]), hash(parentZip[prefix + file.path]));
    if (!/\.mdx?$/.test(file.path)) continue;
    const markdown = Buffer.from(leafZip[file.path]).toString('utf8');
    for (const match of markdown.matchAll(/\]\(([^\s)]+)\)/g)) {
      const target = match[1].split('#')[0];
      if (!target || /^[a-z]+:/i.test(target)) continue;
      const resolved = path.posix.normalize(path.posix.join(path.posix.dirname(file.path), target));
      assert.ok(!resolved.startsWith('../') && leafZip[resolved], `包内断链: ${file.path} -> ${target}`);
    }
  }
  const ui = parse(Buffer.from(leafZip['agents/openai.yaml']).toString('utf8'));
  assert.match(ui.interface.default_prompt, /\$research-to-document/);
  assert.notEqual(ui.policy?.allow_implicit_invocation, false);
});

test('研究台账不破坏原 ID，支持来源分组、逐篇报告与缺失指标', async () => {
  const directory = path.join(root, 'skills/future-props-lab-automation', prefix);
  const tables = JSON.parse(await fs.readFile(path.join(directory, 'assets/ledger-tables.json')));
  const byId = new Map(tables.map(t => [t.id, t]));
  for (const id of ['sources', 'comparison', 'validation', 'questions', 'evidence', 'claims', 'figures', 'metrics', 'search_coverage']) {
    assert.ok(byId.has(id));
  }
  const sources = new Map(byId.get('sources').fields.map(f => [f.id, f]));
  assert.equal(sources.get('sources_notes').type, 'note');
  assert.equal(sources.get('sources_authors').type, 'text');
  assert.equal(sources.get('sources_files').type, 'attachment');
  assert.deepEqual(sources.get('sources_kind').options.map(o => o.id), ['official', 'paper', 'code', 'experience', 'experiment']);
  const metrics = new Map(byId.get('metrics').fields.map(f => [f.id, f]));
  assert.equal(metrics.get('metrics_value').type, 'number');
  assert.equal(metrics.get('metrics_raw').type, 'text');
  assert.equal(metrics.get('metrics_at').type, 'text');
  assert.deepEqual(metrics.get('metrics_status').options.map(o => o.id), ['available', 'not_public', 'restricted', 'failed', 'not_applicable']);
  for (const table of tables) {
    assert.ok(table.fields.length <= 50);
    assert.equal(new Set(table.fields.map(f => f.id)).size, table.fields.length);
    const fields = new Set(table.fields.map(f => f.id));
    for (const view of table.views) {
      if (view.config.group_field_id) assert.ok(fields.has(view.config.group_field_id));
      for (const filter of view.config.filters ?? []) assert.ok(fields.has(filter.field_id));
    }
  }
});
