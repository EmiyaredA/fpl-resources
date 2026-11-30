import { evaluate } from '@mdx-js/mdx';
import * as runtime from 'react/jsx-runtime';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import remarkGfm from 'remark-gfm';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root=fileURLToPath(new URL('../',import.meta.url));
const skill=path.join(root,'skills/future-props-lab-automation/skills/thought-workshop/research-to-document');
const escape=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const label=children=>React.Children.toArray(children).map(x=>typeof x==='string'||typeof x==='number'?x:React.isValidElement(x)?label(x.props.children):'').join('');

// Only compile the maintained templates and explicitly selected, trusted examples.
export async function renderReport(source,{navigation=[],active=''}={}){
 const mod=await evaluate(source,{...runtime,remarkPlugins:[remarkGfm],development:false});
 if(!mod.meta?.title)throw Error('MDX report requires exported meta.title');
 const toc=[];
 const H2=({children,...props})=>{const id='section-'+(toc.length+1);toc.push({id,text:label(children)});return React.createElement('h2',{...props,id},children)};
 const body=renderToStaticMarkup(React.createElement(mod.default,{components:{h2:H2}}));
 if(/<h1\b/i.test(body))throw Error('Report body must not repeat the native document title');
 const pending=/模板|待填充/.test(mod.meta.status||'');
 const nav=navigation.map(n=>`<a href="${escape(n.href)}"${n.href===active?' class="active" aria-current="page"':''}>${escape(n.label)}</a>`).join('');
 const html=`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escape(mod.meta.title)}</title><link rel="stylesheet" href="report-preview.css"></head><body><nav class="preview-nav" aria-label="报告预览"><span>RESEARCH / v0.2.2</span>${nav}</nav><div class="report-shell"><main class="report-paper"><header class="report-header"><span class="report-kind">${escape(mod.meta.kind||'研究报告')} · ${escape(mod.meta.status||'')}</span><h1>${escape(mod.meta.title)}</h1><p>${escape(mod.meta.description||'')}</p></header>${pending?'<div class="template-notice">这是可复用模板。说明文字与待获取槽位不属于已完成调研。</div>':''}<article class="report-body">${body}</article><footer class="report-foot">原文证据与分析分开呈现 · 原文截图保留来源与版本 · 预览标题只显示一次</footer></main><aside class="report-toc" aria-label="本页目录"><p>本页目录</p>${toc.map(t=>`<a href="#${t.id}">${escape(t.text)}</a>`).join('')}</aside></div></body></html>`;
 return {html,body,meta:mod.meta,toc};
}

if(process.argv[1]===fileURLToPath(import.meta.url)){
 const arg=n=>{const i=process.argv.indexOf(n);return i<0?undefined:process.argv[i+1]};
 const out=path.resolve(arg('--out')||path.join(root,'.local/research-report-preview'));
 const files=[{href:'source-template.html',label:'逐篇模板',path:path.join(skill,'assets/source-report.mdx')},{href:'technical-template.html',label:'综合模板',path:path.join(skill,'assets/technical-report.mdx')}];
 if(arg('--example'))files.unshift({href:'index.html',label:'真实精读示例',path:path.resolve(arg('--example'))});
 if(arg('--nofig'))files.push({href:'no-figure.html',label:'无图分支演示',path:path.resolve(arg('--nofig'))});
 await fs.mkdir(out,{recursive:true});await fs.copyFile(path.join(skill,'assets/report-preview.css'),path.join(out,'report-preview.css'));
 for(const file of files){const rendered=await renderReport(await fs.readFile(file.path,'utf8'),{navigation:files,active:file.href});await fs.writeFile(path.join(out,file.href),rendered.html);console.log(file.href,rendered.toc.length+' sections')}
}
