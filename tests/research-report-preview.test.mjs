import {test} from 'node:test';
import assert from 'node:assert/strict';
import {promises as fs} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {renderReport} from '../tooling/research-report-preview.mjs';
const base=new URL('../skills/future-props-lab-automation/skills/thought-workshop/research-to-document/assets/',import.meta.url);

test('两种真实MDX模板可编译，只有外壳显示标题，目录与表格保留',async()=>{
 for(const name of ['source-report.mdx','technical-report.mdx']){
  const output=await renderReport(await fs.readFile(new URL(name,base),'utf8'));
  assert.equal((output.html.match(/<h1\b/g)||[]).length,1);
  assert.equal((output.body.match(/<h1\b/g)||[]).length,0);
  assert.ok(output.toc.length>=7);assert.match(output.body,/<table>/);
  assert.match(output.html,/这是可复用模板/);assert.doesNotMatch(output.body,/<img[^>]+src=""/);
  for(const section of output.toc)assert.ok(output.html.includes(`href="#${section.id}"`));
 }
});

test('无图分支不制造图片，填入真实证据的示例保留图片及图注',async()=>{
 const text=await renderReport("export const meta = {title:'无图示例',status:'分支演示'}\n\n## 原文无相关图表\n\n<aside><p>方法、依据与局限的解释。</p></aside>");
 assert.doesNotMatch(text.body,/<img\b/);assert.match(text.body,/方法、依据与局限/);
 const pictured=await renderReport("export const meta = {title:'有图示例'}\n\n## 原文公式\n\n<figure><img src=\"evidence/formula.png\" alt=\"原文公式\" /><figcaption>固定版本，PDF第6页，式2。</figcaption></figure>");
 assert.match(pictured.body,/src="evidence\/formula.png"/);assert.match(pictured.body,/<figcaption>固定版本/);
});

test('重复标题拒绝进入原生文档正文，标题元信息安全输出',async()=>{
 await assert.rejects(renderReport("export const meta = {title:'重复'}\n\n# 重复"),/must not repeat/);
 const result=await renderReport("export const meta = {title:'<script>示例</script>'}\n\n## 正文\n\n内容");
 assert.match(result.html,/<h1>&lt;script&gt;示例&lt;\/script&gt;<\/h1>/);
});
