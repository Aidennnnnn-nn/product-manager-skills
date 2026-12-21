#!/usr/bin/env node
/**
 * check-ui-copy.mjs —— 产品界面说明性文字检查（交付前必跑）
 *
 * 用途：扫描 HTML 原型「产品界面」区域内的说明性 / 解释性文案，防止自行添加无谓提示词。
 *
 * 判定：
 *   1) 类名含 hint / tip / note / notice / callout / help / guide / explain / remark / caution 的元素；
 *   2) 文案命中解释性措辞（不代表、不等于、无需、不提供、按既有契约、以…为准、不自动、
 *      须内置/确认/校验、请确认/核对/注意、温馨提示、仅供参考、说明：、提示：、注：）。
 *
 * 白名单：仅当该处文案属于
 *   - 用户明确要求（data-copy-source="user"）
 *   - PRD / 确认设计稿原文给出（data-copy-source="prd"）
 *   - 功能性界面文案（状态反馈、计数/截断提示、校验或失败原因本体等，data-copy-source="design"）
 *   才允许保留，且元素（或其祖先）必须带 data-copy-source 属性，建议附 data-copy-ref 说明依据。
 *   未标注的命中项一律失败（退出码 1）。
 *
 * 用法：
 *   node scripts/check-ui-copy.mjs <原型文件绝对路径> [--json] [--verbose]
 *
 * 范围：优先只扫描 .scene-stage / .scene-body / .app-shell / .app 内的产品界面；
 *       文档中没有这些容器时，退化扫描文档中排除评审注释容器（屏头、场景说明、图例等）的正文。
 */

import fs from 'node:fs';

const args = process.argv.slice(2);
const file = args.find((a) => !a.startsWith('--'));
const jsonMode = args.includes('--json');
const verbose = args.includes('--verbose');

if (!file) {
  console.error('用法: node scripts/check-ui-copy.mjs <原型.html> [--json] [--verbose]');
  process.exit(2);
}

let html = '';
try {
  html = fs.readFileSync(file, 'utf8');
} catch (err) {
  console.error('读取文件失败: ' + err.message);
  process.exit(2);
}

const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr']);
const RAW = new Set(['script', 'style']);
const ANCHOR_TOKENS = new Set(['scene-stage', 'scene-body', 'app-shell', 'app']);
const REVIEW_TOKENS = new Set(['scene-head', 'scene-header', 'scene-note', 'reg-flow', 'reg-step', 'reg-logic', 'canvas-head', 'review-only', 'legend', 'reg-legend', 'doc-head']);
const AUTO_CLOSE = new Set(['p', 'li', 'option', 'tr', 'td', 'th']);
const ALLOWED_SOURCES = new Set(['user', 'prd', 'design']);

const CLASS_PATTERN = /(?:^|[-_])(hint|tips?|note|notice|callout|help|guide|explain|remark|caution|disclaimer)(?:$|[-_0-9])/i;
const TEXT_PATTERNS = [
  /不代表/,
  /不等于/,
  /无需/,
  /不提供/,
  /按既有契约/,
  /以[^，。；\n]{0,12}为准/,
  /不自动/,
  /须(?:内置|确认|校验)/,
  /请(?:确认|核对|注意)/,
  /温馨提示/,
  /仅供参考/,
  /(?:说明|提示|注)[:：]/,
  /\b(?:note|tip)\s*[:：]/i,
];

const hasAnchor = /class\s*=\s*"[^"]*\b(?:scene-stage|scene-body|app-shell|app)\b[^"]*"/.test(html);

// 行号索引
const lineStarts = [0];
for (let k = 0; k < html.length; k++) if (html[k] === '\n') lineStarts.push(k + 1);
function lineOf(pos) {
  let lo = 0, hi = lineStarts.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (lineStarts[mid] <= pos) lo = mid; else hi = mid - 1;
  }
  return lo + 1;
}

function parseAttrs(s) {
  const attrs = {};
  const re = /([^\s=\/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g;
  let m;
  while ((m = re.exec(s))) {
    attrs[m[1].toLowerCase()] = m[2] !== undefined ? m[2] : m[3] !== undefined ? m[3] : m[4] !== undefined ? m[4] : '';
  }
  return attrs;
}

const stack = [];
let elementId = 0;
const hits = [];
const annotated = [];
const seen = new Set();

function currentProduct() {
  if (hasAnchor) return stack.some((el) => el.isAnchor);
  return !stack.some((el) => el.isReview);
}

function nearestClassTag() {
  for (let k = stack.length - 1; k >= 0; k--) {
    if (stack[k].tag !== 'svg' && stack[k].tag !== 'body' && stack[k].tag !== 'html') {
      return { tag: stack[k].tag, className: stack[k].className };
    }
  }
  return { tag: '', className: '' };
}

function scopeSkipped() {
  return stack.some((el) => el.tag === 'head' || el.tag === 'title' || el.tag === 'script' || el.tag === 'style' || el.tag === 'svg');
}

function annotation() {
  for (let k = stack.length - 1; k >= 0; k--) {
    if (stack[k].copySource !== null) return stack[k];
  }
  return null;
}

function snippet(s) {
  const t = s.replace(/\s+/g, ' ').trim();
  return t.length > 64 ? t.slice(0, 64) + '…' : t;
}

function handleText(text, offset) {
  if (!text || !text.trim()) return;
  if (scopeSkipped()) return;
  if (!currentProduct()) return;
  const clean = text.replace(/\s+/g, ' ').trim();
  if (!clean) return;

  const anno = annotation();
  if (anno) {
    if (ALLOWED_SOURCES.has(anno.copySource)) {
      annotated.push({ line: lineOf(offset), source: anno.copySource, ref: anno.copyRef || '', text: snippet(clean) });
    } else {
      const { tag, className } = nearestClassTag();
      const key = `${anno.id}:bad-source:${clean.slice(0, 40)}`;
      if (!seen.has(key)) {
        seen.add(key);
        hits.push({ line: lineOf(offset), tag, className, reason: 'invalid-copy-source=' + anno.copySource, text: snippet(clean) });
      }
    }
    return;
  }

  // 1) 类名命中：在同一个文本块只报一次（按最近含问题类名的元素）
  for (let k = stack.length - 1; k >= 0; k--) {
    const el = stack[k];
    if (!el.product) continue;
    if (el.badClass) {
      const key = `${el.id}:class:${el.badClass}`;
      if (!seen.has(key)) {
        seen.add(key);
        hits.push({ line: lineOf(offset), tag: el.tag, className: el.className, reason: 'class:' + el.badClass, text: snippet(clean) });
      }
      break;
    }
  }

  // 2) 措辞命中
  for (const re of TEXT_PATTERNS) {
    const m = clean.match(re);
    if (m) {
      const { tag, className } = nearestClassTag();
      const key = `t${offset}:${m[0]}`;
      if (!seen.has(key)) {
        seen.add(key);
        hits.push({ line: lineOf(offset), tag, className, reason: 'text:' + m[0], text: snippet(clean) });
      }
      break;
    }
  }
}

// 线性扫描
let i = 0;
const n = html.length;
while (i < n) {
  const lt = html.indexOf('<', i);
  if (lt === -1) { handleText(html.slice(i), i); break; }
  if (lt > i) handleText(html.slice(i, lt), i);

  if (html.startsWith('<!--', lt)) {
    const end = html.indexOf('-->', lt + 4);
    i = end === -1 ? n : end + 3;
    continue;
  }
  if (html[lt + 1] === '!' || html[lt + 1] === '?') {
    const end = html.indexOf('>', lt);
    i = end === -1 ? n : end + 1;
    continue;
  }

  // 找到标签结束（跳过引号内 >）
  let j = lt + 1, q = null;
  while (j < n) {
    const ch = html[j];
    if (q) { if (ch === q) q = null; }
    else if (ch === '"' || ch === "'") q = ch;
    else if (ch === '>') break;
    j++;
  }
  if (j >= n) { handleText(html.slice(lt), lt); break; }

  const rawTag = html.slice(lt + 1, j);
  const closeMatch = /^\s*\/\s*([a-zA-Z][\w:-]*)/.exec(rawTag);
  const isClose = !!closeMatch;
  const selfClose = /\/\s*$/.test(rawTag);
  const openMatch = /^\s*([a-zA-Z][\w:-]*)([\s\S]*)$/.exec(rawTag);
  const name = ((isClose ? closeMatch[1] : openMatch ? openMatch[1] : '') || '').toLowerCase();

  if (isClose) {
    for (let k = stack.length - 1; k >= 0; k--) {
      if (stack[k].tag === name) { stack.length = k; break; }
    }
    i = j + 1;
    continue;
  }

  if (!name) { i = j + 1; continue; }

  const attrStr = openMatch ? openMatch[2] : '';
  const attrs = parseAttrs(attrStr);
  const classNames = (attrs.class || '').split(/\s+/).filter(Boolean);
  let badClass = '';
  for (const c of classNames) { if (CLASS_PATTERN.test(c)) { badClass = c; break; } }

  const inAnchor = classNames.some((c) => ANCHOR_TOKENS.has(c));
  const inReview = classNames.some((c) => REVIEW_TOKENS.has(c) || c.startsWith('review-'));
  const copySource = Object.prototype.hasOwnProperty.call(attrs, 'data-copy-source') ? attrs['data-copy-source'] : null;

  if (RAW.has(name) && !selfClose) {
    const closeRe = new RegExp('</' + name + '\\s*>', 'i');
    const rest = html.slice(j + 1);
    const m = closeRe.exec(rest);
    i = m ? j + 1 + m.index + m[0].length : n;
    continue;
  }

  if (AUTO_CLOSE.has(name)) {
    for (let k = stack.length - 1; k >= 0; k--) {
      if (stack[k].tag === name) { stack.length = k; break; }
      if (['p', 'li', 'option', 'tr', 'td', 'th', 'div', 'section', 'body'].includes(stack[k].tag)) break;
    }
  }
  if (name === 'li') {
    for (let k = stack.length - 1; k >= 0; k--) {
      if (stack[k].tag === 'li') { stack.length = k; break; }
      if (['ul', 'ol'].includes(stack[k].tag)) break;
    }
  }

  const parentProduct = stack.length ? stack[stack.length - 1].product : false;
  const product = hasAnchor ? (parentProduct || inAnchor) : (inReview ? false : (parentProduct || !inReview));

  if (!VOID.has(name) && !selfClose) {
    stack.push({
      id: ++elementId,
      tag: name,
      className: classNames.join(' '),
      badClass,
      isAnchor: inAnchor,
      isReview: inReview,
      product,
      copySource,
      copyRef: attrs['data-copy-ref'] || '',
    });
  }
  i = j + 1;
}

const result = {
  file,
  scope: hasAnchor ? 'product-containers' : 'fallback-exclude-review',
  hits,
  annotatedCount: annotated.length,
  annotated: verbose || jsonMode ? annotated : undefined,
};

if (jsonMode) {
  console.log(JSON.stringify(result, null, 2));
} else {
  if (hits.length === 0) {
    console.log(`PASS 未发现未标注的说明性文字（已标注保留 ${annotated.length} 处）：${file}`);
    if (verbose) for (const a of annotated) console.log(`  · [${a.source}] ${a.text}`);
  } else {
    console.log(`FAIL 发现 ${hits.length} 处未标注的说明性文字：${file}`);
    for (const h of hits) {
      console.log(`  · 第 ${h.line} 行 <${h.tag} class="${h.className}"> ${h.reason} —— ${h.text}`);
    }
    console.log('处理：删除该文案（规则解释移到场景说明 / 交付说明 / 需求文档）；若确属用户明确要求、PRD·设计稿原文或功能性反馈文案，给元素加 data-copy-source="user|prd|design"（可附 data-copy-ref 说明依据）后重跑。');
    if (verbose) for (const a of annotated) console.log(`  已标注: [${a.source}] ${a.text}`);
  }
}

process.exit(hits.length === 0 ? 0 : 1);
