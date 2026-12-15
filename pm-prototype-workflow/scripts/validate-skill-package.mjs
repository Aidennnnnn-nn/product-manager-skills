#!/usr/bin/env node
/** 验证 pm-prototype-workflow 包内资源、相对引用和模板契约。 */
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { checkLightDocument } from './校验浅色后台.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const required = [
  'assets/后台基础框架.html',
  'SKILL.md',
  'agents/openai.yaml',
  'assets/个人风格Token.json',
  'assets/个人风格组件契约.json',
  'assets/icons.js',
  'assets/icons.manifest.json',
  'references/个人风格原型模板.html',
  'references/个人风格组件状态样例.html',
  'references/个人风格UI与交互规范.md',
  'scripts/audit.mjs',
  'assets/浅色后台Token.json',
  'assets/浅色后台组件契约.json',
  'assets/浅色后台组件.css',
  'assets/浅色后台交互.js',
  'assets/浅色后台图标.json',
  'references/浅色后台UI与交互规范.md',
  'references/浅色后台原型数据.json',
  'references/浅色后台原型模板.html',
  'references/浅色后台组件状态样例.html',
  'references/浅色后台交互原型样例.html',
  'references/浅色后台组件样例数据.json',
  'references/浅色后台原型_多屏预览.png',
  'references/浅色后台组件_状态预览.png',
  'scripts/生成浅色后台原型.mjs',
  'scripts/校验浅色后台.mjs',
  'scripts/校验设计稿复用.py',
  'references/确认设计稿复用规范.md',
  'references/设计稿复用_机制样例.html',
  'references/设计稿复用_机制样例契约.json',
];
const issues = [];
for (const rel of required) {
  try { await fs.access(path.join(root, rel)); } catch { issues.push(`缺少文件：${rel}`); }
}
const read = async (rel) => fs.readFile(path.join(root, rel), 'utf8');
const shellSource=await read('assets/后台基础框架.html');
const emptySlots=[...shellSource.matchAll(/data-slot="([a-z]+)"><\//g)].map(match=>match[1]);
if(emptySlots.join(',')!=='brand,platform,navigation,tabs,title,content'||/<(?:img|footer|table)\b/i.test(shellSource))issues.push('后台基础框架含预置内容，或业务槽缺失');
let contract, manifest, tokens, template, componentSample;
try { contract = JSON.parse(await read('assets/个人风格组件契约.json')); } catch (e) { issues.push(`组件契约不可解析：${e.message}`); }
try { manifest = JSON.parse(await read('assets/icons.manifest.json')); } catch (e) { issues.push(`图标清单不可解析：${e.message}`); }
try { tokens = JSON.parse(await read('assets/个人风格Token.json')); } catch (e) { issues.push(`Token 不可解析：${e.message}`); }
try { template = await read('references/个人风格原型模板.html'); } catch {}
try { componentSample = await read('references/个人风格组件状态样例.html'); } catch {}
if (contract && template) {
  const names = [...template.matchAll(/data-component="([^"]+)"/g)].map((m) => m[1]);
  for (const name of new Set(names)) if (!contract.components?.[name]) issues.push(`模板组件未登记：${name}`);
  for (const m of template.matchAll(/data-component="([^"]+)"[^>]*data-variant="([^"]+)"/g)) {
    const [_, name, variant] = m;
    if (!contract.components?.[name]?.variants?.includes(variant)) issues.push(`模板变体未登记：${name}/${variant}`);
  }
  if (!template.includes('data-style-profile="personal"')) issues.push('个人模板缺少 personal 档案标记');
  if (/<(?:script|link|img|source)[^>]+(?:src|href)=["']https?:\/\//i.test(template)) issues.push('个人模板包含外部资源');
}
if (manifest) {
  for (const group of manifest.groups || []) {
    const source = await read(`assets/${group.file}`);
    for (const icon of group.icons || []) {
      if (!source.includes(`${icon.key}: '<svg`)) issues.push(`图标清单未在 ${group.file} 找到：${icon.key}`);
    }
  }
}
if (componentSample && (!componentSample.includes('data-component=') || /<(?:script|link|img|source)[^>]+(?:src|href)=['"]https?:\/\//i.test(componentSample))) issues.push('组件样例缺少组件标记或包含外部资源');
if (tokens && (!tokens.css || Object.keys(tokens.css).length < 10)) issues.push('个人 Token 数量异常');
for(const rel of ['references/浅色后台原型模板.html','references/浅色后台组件状态样例.html','references/浅色后台交互原型样例.html']) {
  try {issues.push(...checkLightDocument(await read(rel),true).map(v=>rel+'：'+v));}catch(e){issues.push(rel+'：'+e.message);}
}
try {
 const registry=JSON.parse(await read('assets/浅色后台图标.json'));
 for(const [key,item] of Object.entries(registry.icons)) {
  if(item.format==='png') {
   const bytes=Buffer.from(item.content.split(',')[1] || '', 'base64');
   if(!item.content.startsWith('data:image/png;base64,') || bytes.length<33 || bytes.subarray(0,8).toString('hex')!=='89504e470d0a1a0a' || bytes.subarray(12,16).toString()!=='IHDR' || bytes.readUInt32BE(16)!==80 || bytes.readUInt32BE(20)!==80) issues.push('浅色PNG为空、格式或尺寸错误：'+key);
  }
  const hash=createHash('sha256').update(item.format==='png'?Buffer.from(item.content.split(',')[1], 'base64'):item.content).digest('hex');
  if(hash!==item.sha256)issues.push('浅色图标哈希不符：'+key);
  if(!item.source||!item.usage)issues.push('浅色图标缺少来源或用途：'+key);
  if(item.format==='svg' && /<(?:script|use|image)\b|(?:href|src)=[\"']https?:/i.test(item.content))issues.push('浅色SVG含外部引用或非内联资源：'+key);
  if(item.format==='svg' && (!/<svg\b/.test(item.content) || !/<(?:path|rect|circle|ellipse|line|polyline|polygon)\b/.test(item.content) || !/<\/svg>/.test(item.content))) issues.push('浅色SVG为空或缺少图元：'+key);
 }
}catch(e){issues.push('浅色图标登记错误：'+e.message);}
// 验证确认稿复用：允许内容变化，拒绝壳层、样式、图标、脚本和来源篡改。
const reuseChecks = [];
let reuseTmp;
try {
  const sample = await read('references/设计稿复用_机制样例.html');
  const contract = JSON.parse(await read('references/设计稿复用_机制样例契约.json'));
  const samplePath = path.join(root, 'references', contract.source.path);
  if (createHash('sha256').update(await fs.readFile(samplePath)).digest('hex') !== contract.source.sha256) issues.push('确认稿机制样例哈希不一致');
  reuseTmp = await fs.mkdtemp(path.join(os.tmpdir(), '设计稿复用校验_'));
  const contractPath = path.join(reuseTmp, '样例契约.json');
  const target = path.join(reuseTmp, '派生样例.html');
  const absoluteContract = { ...contract, source: { ...contract.source, path: samplePath } };
  const mutations = [
    ['原样通过', sample, true],
    ['允许文本与属性通过', sample.replace('>示例操作</button>', '>查看样例</button>').replace('placeholder="请输入"', 'placeholder="输入示例"'), true],
    ['CSS漂移拦截', sample.replace('background:#222', 'background:#333'), false],
    ['DOM增删拦截', sample.replace('</main>', '<div>额外内容</div></main>'), false],
    ['图标路径变化拦截', sample.replace('M4 12h16M12 4v16', 'M1 1h22'), false],
    ['脚本注入拦截', sample.replace('</body>', '<script>void 0;</script></body>'), false],
    ['外部资源拦截', sample.replace('</head>', '<link rel="stylesheet" href="https://example.invalid/a.css"></head>'), false],
    ['重复ID拦截', sample.replace('</main>', '<div id="sample-action"></div></main>'), false],
    ['样式属性绕过拦截', sample.replace('id="sample-action"', 'id="sample-action" style="display:none"'), false],
    ['文档模式变化拦截', sample.replace('<!doctype html>', ''), false],
  ];
  const run = async (name, html, expected, config = absoluteContract) => {
    await fs.writeFile(contractPath, JSON.stringify(config));
    await fs.writeFile(target, html);
    const child = spawnSync('python3', ['-B', path.join(root, 'scripts/校验设计稿复用.py'), target, '--contract', contractPath], { encoding: 'utf8', timeout: 15000, maxBuffer: 1024 * 1024 });
    if (child.error) throw child.error;
    let output;
    try { output = JSON.parse(child.stdout); } catch { throw Error('确认稿校验未返回 JSON：' + String(child.stderr || child.stdout).slice(0, 200)); }
    const passed = expected ? child.status === 0 && output.result === '通过' : child.status === 1 && output.result === '失败' && output.issues?.length > 0;
    reuseChecks.push({ name, passed });
    if (!passed) issues.push('确认稿校验行为异常：' + name);
  };
  for (const [name, html, expected] of mutations) await run(name, html, expected);
  await run('原稿哈希变化拦截', sample, false, { ...absoluteContract, source: { ...absoluteContract.source, sha256: '0'.repeat(64) } });
  await run('契约开放style拦截', sample, false, { ...absoluteContract, allowedSlots: [{ id: 'sample-action', attributes: ['style'], reason: '无效扩展' }] });
} catch (error) { issues.push('确认稿复用包校验错误：' + error.message); }
finally { if (reuseTmp) await fs.rm(reuseTmp, { recursive: true, force: true }); }
const result = { root, requiredFiles: required.length, reuseChecks, issues, result: issues.length ? '失败' : '通过' };
console.log(JSON.stringify(result, null, 2));
process.exit(issues.length ? 1 : 0);
