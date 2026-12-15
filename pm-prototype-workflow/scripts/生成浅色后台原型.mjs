#!/usr/bin/env node
/** 固定模板生成器。仅填业务 JSON，不接收 HTML、CSS、JS、尺寸、颜色或图标路径。 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const css=read('assets/浅色后台组件.css'), runtime=read('assets/浅色后台交互.js');
const baseFrame=read('assets/后台基础框架.html');
const framePart=(pattern)=>{const match=pattern.exec(baseFrame);if(!match)throw Error('后台基础框架结构缺失');return match[1];};
const frameCss=framePart(/<style id="frame-style">([\s\S]*?)<\/style>/);
const frameRuntime=framePart(/<script id="frame-runtime">([\s\S]*?)<\/script>/);
const frameBody=framePart(/<body>\s*([\s\S]*?)\s*<script id="frame-runtime">/);
const registry=JSON.parse(read('assets/浅色后台图标.json')).icons;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const json=v=>JSON.stringify(v).replace(/</g,'\\u003c');
const c=(name,variant='default')=>`data-component="${name}" data-variant="${variant}"`;
let iconSequence=0;
const icon=(key,size='normal')=>{
 const item=registry[key];if(!item)throw Error('未登记图标 '+key);
 let content=item.content;
 if(item.format==='svg'){
  const prefix='la-svg-'+(++iconSequence)+'-';
  for(const m of [...content.matchAll(/\bid="([^"]+)"/g)]) content=content.split('id="'+m[1]+'"').join('id="'+prefix+m[1]+'"').split('url(#'+m[1]+')').join('url(#'+prefix+m[1]+')');
 }
 return `<span class="la-icon" data-light-icon="${esc(key)}" data-size="${size}" aria-hidden="true">${item.format==='svg'?content:`<img src="${content}" alt="">`}</span>`;
};
const btn=(label,variant='default',attrs='',key)=>`<button type="button" class="la-btn" ${c('button',variant)} ${attrs}>${key?icon(key):''}${esc(label)}</button>`;
const ib=(key,label,attrs='',plain=true)=>`<button type="button" class="la-icon-btn" ${c('icon-button',plain?'plain':'default')} title="${esc(label)}" aria-label="${esc(label)}" ${attrs}>${icon(key)}</button>`;
const attrs=a=>a.go?`data-go="${esc(a.go)}"`:'';
const action=a=>btn(a.label,a.variant||'default',attrs(a),a.icon);
const status=v=>`<span class="la-status" ${c('status',v.tone||'default')}>${esc(v.text)}</span>`;
function choice(type,label,id,{checked=false,disabled=false,name=id,value=label}={}){
 return `<label class="la-choice"><input id="${id}" type="${type}" name="${esc(name)}" value="${esc(value)}" ${c(type)} ${checked?'checked':''} ${disabled?'disabled':''}>${esc(label)}</label>`;
}
function combo(f,id,filter){
 const value=f.value??'',selected=f.options.find(o=>o.value===value);
 return `<div class="la-combobox" data-value="${esc(value)}" data-default="${esc(value)}" ${filter!==undefined?`data-filter="${filter}"`:''}><button type="button" class="la-input" ${c('combobox')} id="${id}" role="combobox" aria-expanded="false" aria-controls="${id}-options" aria-label="${esc(f.label)}" ${f.disabled?'disabled':''}><span class="la-selected-value">${esc(selected?.label||f.placeholder||'请选择')}</span>${icon('chevronDown')}</button><div class="la-options" id="${id}-options" role="listbox" hidden>${f.options.map(o=>`<button type="button" class="la-option" ${c('option')} role="option" data-value="${esc(o.value)}" aria-selected="${o.value===value}">${esc(o.label)}</button>`).join('')}</div></div>`;
}
function field(f,id,filter){
 let control;const err=f.error?`aria-invalid="true" aria-describedby="${id}-error"`:'';
 const base=`id="${id}" aria-label="${esc(f.label)}" ${f.disabled?'disabled':''} ${err}`;
 if(f.type==='select')control=combo(f,id,filter);
 else if(f.type==='textarea')control=`<textarea class="la-textarea" ${c('textarea')} ${base} placeholder="${esc(f.placeholder||'请输入')}">${esc(f.value||'')}</textarea>`;
 else if(['checkbox','radio'].includes(f.type))control=choice(f.type,f.choiceLabel||f.label,id,{checked:f.checked,disabled:f.disabled,name:f.name||id});
 else if(f.type==='switch')control=`<button type="button" class="la-switch" ${c('switch')} ${base} role="switch" aria-checked="${Boolean(f.checked)}"><span class="la-switch-track" aria-hidden="true"></span><span>${esc(f.checked?'已开启':'已关闭')}</span></button>`;
 else control=`<input class="la-input" ${c('input')} ${base} type="${f.type||'text'}" value="${esc(f.value||'')}" data-default="${esc(f.value||'')}" placeholder="${esc(f.placeholder||'请输入')}" ${filter!==undefined?`data-filter="${filter}"`:''}>`;
 return `<div class="la-field"><label class="la-field-label" for="${id}">${esc(f.label)}</label>${control}${f.error?`<span class="la-field-error" id="${id}-error">${esc(f.error)}</span>`:''}</div>`;
}
function pagination(total,id){return `<div class="la-pagination" ${c('pagination')}><span>共 <strong data-total>${total}</strong> 条</span>${ib('chevronLeft','上一页','disabled')}<button type="button" class="la-page" ${c('page')} aria-current="page">1</button>${ib('chevronRight','下一页','disabled')}<span>每页 15 条</span></div>`;}
function table(s){
 return `<div class="la-filterbar">${(s.filters||[]).map((f,i)=>field(f,`${s.id}-filter-${i}`,f.column)).join('')}${s.filters?.length?`<div class="la-filter-actions">${btn('查询','primary','data-action="query"')}${btn('重置','default','data-action="reset"')}</div>`:''}<div class="la-primary-slot">${(s.actions||[]).map(action).join('')}</div></div><div class="la-table-wrap"><table class="la-table" ${c('table')}><thead><tr>${s.columns.map(k=>`<th scope="col">${esc(k)}</th>`).join('')}${s.rowActions?.length?'<th scope="col">操作</th>':''}</tr></thead><tbody>${s.rows.map((row,i)=>`<tr>${row.map(v=>`<td title="${esc(typeof v==='object'?v.text:v)}">${typeof v==='object'?status(v):esc(v)}</td>`).join('')}${s.rowActions?.length?`<td><div class="la-row-actions">${s.rowActions.map(a=>ib(a.type,{'view':'查看','edit':'编辑','delete':'删除','reset-password':'重置密码'}[a.type],attrs(a))).join('')}</div></td>`:''}</tr>`).join('')}</tbody></table></div>${pagination(s.rows.length,s.id)}`;
}
function state(s){return `<div class="la-state" ${c('state',s.state)}>${s.state==='loading'?'<span class="la-spinner" aria-hidden="true"></span>':''}<h3>${esc(s.message)}</h3>${(s.actions||[]).map(action).join('')}</div>`;}
function workspaceTabs(screen){
 const tabs=screen.tabs??[{label:screen.title,current:true}];
 return tabs.map(tab=>`<span class="la-tab" ${c('tab')} role="listitem" ${tab.current?'aria-current="page"':''}><span class="la-tab-label" title="${esc(tab.label)}">${esc(tab.label)}</span>${tab.closeMark?icon('tab-close','tab'):''}</span>`).join('');
}
function shell(s,config){
 const brand = config.brandLogo
   ? `<img class="la-brand-logo" src="${esc(config.brandLogo)}" alt="${esc(config.brand)}">`
   : esc(config.brand);
 const slots={brand,platform:`<div class="la-platform-mark">${icon('platform')}</div><span class="la-platform-name">${esc(config.platform)}</span>`,
 navigation:config.navigation.map(n=>`<button type="button" class="la-menu-item" ${c('navigation')} ${n.key===s.menu?'aria-current="page"':''} ${n.go?`data-go="${esc(n.go)}"`:''}>${icon(n.key==='user'&&n.key===s.menu?'nav-user-active':'nav-'+n.key)}<span class="la-menu-label">${esc(n.label)}</span></button>`).join(''),tabs:workspaceTabs(s),title:esc(s.title),content:s.type==='table'?table(s):s.type==='form'?`<form class="la-form">${s.fields.map((f,i)=>field(f,`${s.id}-field-${i}`)).join('')}<div class="la-form-actions">${(s.actions||[]).map(action).join('')}</div></form>`:state(s)};
 let layout=frameBody;
 if(s.nav==='collapsed')layout=layout.replace('data-nav="expanded"','data-nav="collapsed"').replace('aria-expanded="true"','aria-expanded="false"').replace('aria-label="收起导航"','aria-label="展开导航"');
 return layout.replace(/(data-slot="([a-z]+)">)(<\/)/g,(_,opening,key,closing)=>opening+slots[key]+closing);
}
function screen(s,config){
 if(s.type==='dialog')return `<div class="la-component-stage"><section class="la-dialog" ${c('dialog')} role="dialog" aria-labelledby="${s.id}-title" aria-describedby="${s.id}-message"><h3 id="${s.id}-title">${esc(s.title)}</h3><p id="${s.id}-message">${esc(s.message)}</p><footer>${s.actions.map(action).join('')}</footer></section></div>`;
 if(s.type==='toast')return `<div class="la-component-stage"><div class="la-toast" ${c('toast',s.tone||'success')} role="status">${icon('check')}<span>${esc(s.message)}</span></div>${(s.actions||[]).map(action).join('')}</div>`;
 return shell(s,config);
}
function gallery(){
 const sample=(title,body,wide=false)=>`<section class="la-sample${wide?' la-sample-wide':''}"><h2>${title}</h2>${body}</section>`;
 return `<h1 class="la-gallery-title">浅色后台组件状态样例</h1><main class="la-samples">${sample('按钮与图标操作',`<div class="la-sample-line">${btn('主要操作','primary')}${btn('次要操作')}${btn('删除','danger')}${btn('文字操作','text')}</div><div class="la-sample-line">${btn('不可操作','primary','disabled')}${['view','edit','delete','reset-password'].map(k=>ib(k,{view:'查看',edit:'编辑',delete:'删除','reset-password':'重置密码'}[k])).join('')}</div>`)}${sample('输入与选择',field({label:'名称',value:'演示名称'},'sample-name')+'<br>'+field({label:'状态',type:'select',value:'all',options:[{value:'all',label:'全部'},{value:'enabled',label:'启用'},{value:'disabled',label:'停用'}]},'sample-select')+'<br>'+field({label:'必填信息',error:'请补充信息'},'sample-error')+'<br>'+field({label:'备注',type:'textarea',placeholder:'请输入'},'sample-text'))}${sample('勾选与开关',`<div class="la-sample-line">${choice('checkbox','未选','sample-check-1')}${choice('checkbox','已选','sample-check-2',{checked:true})}${choice('checkbox','不可操作','sample-check-3',{disabled:true})}</div><div class="la-sample-line">${choice('radio','选项一','sample-radio-1',{checked:true,name:'sample-radio'})}${choice('radio','选项二','sample-radio-2',{name:'sample-radio'})}</div>${field({type:'switch',label:'开关',checked:true},'sample-switch')}`)}${sample('状态标签与反馈',`<div class="la-sample-line">${status({text:'启用',tone:'success'})}${status({text:'待处理',tone:'warning'})}${status({text:'异常',tone:'danger'})}${status({text:'停用'})}</div><div class="la-toast" ${c('toast','success')} role="status">${icon('check')}操作成功</div>`)}${sample('确认组件',screen({id:'sample-dialog',type:'dialog',title:'确认删除',message:'确认删除所选记录？',actions:[{label:'取消'},{label:'确认',variant:'primary'}]},{}))}${sample('空、加载、失败、无权限', ['empty','loading','error','forbidden'].map((v,i)=>`<div class="la-sample-line">${v==='loading'?'<span class="la-spinner" aria-hidden="true"></span>':''}<span>${['暂无数据','正在加载','加载失败','暂无权限'][i]}</span></div>`).join(''))}${sample('设备图标资产',`<div class="la-device-list">${Object.keys(registry).filter(k=>k.startsWith('device-')).map(k=>`<div class="la-device-item">${icon(k,'device')}<span>${esc(k.slice(7))}</span></div>`).join('')}</div>`,true)}</main>`;
}
const fail=m=>{throw Error(m);};
function object(v,keys,where){if(!v||typeof v!=='object'||Array.isArray(v))fail(where+' 应为对象');for(const k of Object.keys(v))if(!keys.includes(k))fail(where+' 未登记字段 '+k);}
function text(v,w,required=true){if(v===undefined&&!required)return;if(typeof v!=='string'||!v.trim()||v.length>500||/[<>]/.test(v))fail(w+' 应为非空纯文本，最多500字');}
function array(v,w,min=0,max=100){if(!Array.isArray(v)||v.length<min||v.length>max)fail(w+' 数组数量无效');}
export function validateConfig(q){
 object(q,['preset','mode','title','brand','brandLogo','platform','navigation','screens','rows','flows','initial'],'配置');
 if(q.preset!=='light-admin')fail('preset 必须为 light-admin');
 if(!['static','interactive','catalogue'].includes(q.mode))fail('mode 无效');text(q.title,'title');
 if(q.mode==='catalogue'){if(Object.keys(q).some(k=>!['preset','mode','title'].includes(k)))fail('组件样例不接受业务覆盖');return;}
 if (q.brandLogo !== undefined) {
   const match = typeof q.brandLogo === 'string' && /^data:image\/(svg\+xml|png);base64,([A-Za-z0-9+/]+={0,2})$/.exec(q.brandLogo);
   if (!match) fail('brandLogo 应为 SVG 或 PNG 的 Base64 data URL');
   const [, format, encoded] = match;
   const bytes = Buffer.from(encoded, 'base64');
   if (bytes.toString('base64') !== encoded) fail('brandLogo 的 Base64 编码无效');
   const isImage = format === 'png'
     ? bytes.subarray(0, 8).toString('hex') === '89504e470d0a1a0a'
     : /<svg(?:\s|>)/.test(bytes.toString('utf8'));
   if (!isImage) fail('brandLogo 内容与声明的图片格式不符');
 }
 text(q.brand,'brand');text(q.platform,'platform');array(q.navigation,'navigation',1,5);array(q.screens,'screens',1,26);
 const ids=q.screens.map(s=>s.id);if(new Set(ids).size!==ids.length)fail('重复屏号');
 const groups=[...new Set(ids.map(id=>Number(String(id).slice(0,-1))))].sort((a,b)=>a-b);groups.forEach((g,i)=>{if(g!==i+1)fail('屏号组必须从1连续编号');const letters=ids.filter(id=>Number(String(id).slice(0,-1))===g).map(id=>String(id).slice(-1)).sort();letters.forEach((v,j)=>{if(v!==String.fromCharCode(97+j))fail('屏号字母必须从a连续编号');});});
 const go=(v,w)=>{if(v!==undefined&&!ids.includes(v))fail(w+' 指向不存在的屏 '+v);};
 const acts=(aa,w)=>{if(aa===undefined)return;array(aa,w,0,8);aa.forEach(a=>{object(a,['label','variant','icon','go'],w);text(a.label,w+' label');if(a.variant&&!['default','primary','danger','text'].includes(a.variant))fail('按钮变体未登记');if(a.icon&&!['plus','download','search','reset','close'].includes(a.icon))fail('按钮图标语义未登记');go(a.go,w);});};
 const fieldCheck=(f,w)=>{
 object(f,['type','label','value','placeholder','options','disabled','error','checked','name','choiceLabel','column'],w);text(f.label,w+' label');
 if(f.type&&!['text','email','password','textarea','select','checkbox','radio','switch'].includes(f.type))fail(w+' 控件类型未登记');
 for(const k of ['value','placeholder','error','name','choiceLabel'])if(f[k]!==undefined&&f[k]!=='')text(f[k],w+' '+k);
 for(const k of ['disabled','checked'])if(f[k]!==undefined&&typeof f[k]!=='boolean')fail(w+' '+k+' 必须为布尔值');
 if(f.type==='select'){array(f.options,w+' options',1,30);if(new Set(f.options.map(o=>o.value)).size!==f.options.length)fail('选项值重复');f.options.forEach(o=>{object(o,['value','label'],'选项');if(typeof o.value!=='string')fail('选项value必须为字符串');text(o.label,'选项label');});if(f.value!==undefined&&!f.options.some(o=>o.value===f.value))fail('默认选项不存在');}
 if(f.type!=='select'&&f.options)fail('仅select允许options');
 };
 q.navigation.forEach(n=>{object(n,['key','label','go'],'导航');if(!['user','team','platform','resource','permission'].includes(n.key))fail('导航语义未登记');text(n.label,'导航名称');go(n.go,'导航');});if(new Set(q.navigation.map(n=>n.key)).size!==q.navigation.length)fail('导航key重复');
 q.screens.forEach(s=>{
 if(!/^\d+[a-z]$/.test(s.id))fail('屏号格式不正确');
 const common=['id','title','entry','type','actions'];
 const keys={table:['menu','nav','columns','rows','filters','rowActions'],form:['menu','nav','fields'],state:['menu','nav','state','message'],dialog:['message'],toast:['message','tone']};
 if(!keys[s.type])fail('未支持屏类型 '+s.type);object(s,[...common,...keys[s.type],...(['table','form','state'].includes(s.type)?['tabs']:[])],'屏 '+s.id);text(s.title,'屏标题');text(s.entry,'入口');acts(s.actions,'操作');
 if(['table','form','state'].includes(s.type)){if(!q.navigation.some(n=>n.key===s.menu))fail('页面菜单未登记');if(s.nav&&!['expanded','collapsed'].includes(s.nav))fail('nav无效');}
 if(s.tabs!==undefined){
  array(s.tabs,'工作区页签',1,12);for(const tab of s.tabs){object(tab,['label','current','closeMark'],'页签');text(tab.label,'页签名称');for(const key of ['current','closeMark'])if(tab[key]!==undefined&&typeof tab[key]!=='boolean')fail('页签 '+key+' 必须为布尔值');}
  if(s.tabs.filter(tab=>tab.current).length!==1)fail('工作区必须恰有一个当前页签');
 }
 if(s.type==='table'){
 array(s.columns,'columns',1,8);s.columns.forEach(v=>text(v,'表头'));array(s.rows,'rows',0,15);s.rows.forEach(r=>{array(r,'表格行',s.columns.length,s.columns.length);r.forEach(v=>{if(v&&typeof v==='object'){object(v,['text','tone'],'状态');text(v.text,'状态文本');if(v.tone&&!['default','success','warning','danger'].includes(v.tone))fail('状态变体无效');}else text(v,'单元格');});});
 array(s.filters||[],'filters',0,6);(s.filters||[]).forEach(f=>{fieldCheck(f,'筛选');if(!['text','select',undefined].includes(f.type)||!Number.isInteger(f.column)||f.column<0||f.column>=s.columns.length)fail('筛选必须指向有效列，类型为text/select');});
 array(s.rowActions||[],'rowActions',0,4);(s.rowActions||[]).forEach(a=>{object(a,['type','go'],'行操作');if(!['view','edit','delete','reset-password'].includes(a.type))fail('行操作语义未登记');go(a.go,'行操作');});
 }
 if(s.type==='form'){array(s.fields,'fields',1,12);s.fields.forEach(f=>fieldCheck(f,'表单'));}
 if(['state','dialog','toast'].includes(s.type))text(s.message,'状态文本');
 if(s.type==='state'&&!['empty','loading','error','forbidden'].includes(s.state))fail('状态未登记');
 if(s.type==='dialog'&&(!s.actions||s.actions.length!==2))fail('确认框必须明确两个操作');
 if(s.type==='toast'&&s.tone&&!['success','danger'].includes(s.tone))fail('Toast变体无效');
 });
 if(!ids.includes(q.initial))fail('initial不存在');array(q.rows,'rows',1,26);q.rows.forEach(r=>array(r,'屏行',1,3));
 const laid=q.rows.flat();if(laid.length!==ids.length||new Set(laid).size!==ids.length||laid.some(v=>!ids.includes(v)))fail('每屏必须且只能布局一次');
 array(q.flows,'flows',Math.max(0,q.rows.length-1),Math.max(0,q.rows.length-1));
 q.flows.forEach((f,i)=>{object(f,['from','to','label'],'流转');array(f.from,'from',1,3);array(f.to,'to',1,3);text(f.label,'触发说明');if(f.from.some(v=>!q.rows[i].includes(v))||f.to.some(v=>!q.rows[i+1].includes(v)))fail('箭头必须连接相邻行');});
}
export function renderDocument(q){
 validateConfig(q);
 iconSequence=0;
 const spec={profile:'project',preset:'light-admin',source:'references/浅色后台UI与交互规范.md',template:'assets/后台基础框架.html',lockedAreas:['框架','组件','图标','Token','布局算法'],allowedChanges:['结构化业务数据','已确认屏序与流转']};
 let body;
 if(q.mode==='catalogue')body=gallery();
 else if(q.mode==='interactive')body=`<main class="la-interactive">${q.screens.map(s=>`<section data-screen="${s.id}" ${s.id===q.initial?'':'hidden'}>${screen(s,q)}</section>`).join('')}</main>`;
 else {
 const width=Math.max(...q.rows.map(r=>r.length))*1474-32;
 body=`<main class="board la-board" style="width:${width+48}px"><header class="la-board-head"><p>静态多屏评审 · 浅色后台</p><h1>${esc(q.title)}</h1></header>${q.rows.map((r,i)=>`<div class="row la-row">${r.map(id=>{const s=q.screens.find(s=>s.id===id);return `<article class="scene" id="scene-${s.id}"><header class="la-scene-head"><h2>${s.id} ${esc(s.title)}</h2><p>入口：${esc(s.entry)}</p></header>${screen(s,q)}</article>`;}).join('')}</div>${q.flows[i]?flow(q.flows[i],width,q.rows[i],q.rows[i+1]):''}`).join('')}</main>`;
 }
 return `<!doctype html>\n<html lang="zh-CN" data-style-profile="project" data-ui-preset="light-admin" data-mode="${q.mode}" data-prototype-strict>\n<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(q.title)}</title>\n<style id="light-admin-style">${css}\n${frameCss}</style>\n<script id="prototype-style" type="application/json">${json(spec)}</script>\n<script id="light-admin-data" type="application/json">${json(q)}</script></head>\n<body>${body}\n<script id="light-admin-runtime">${runtime}\n${frameRuntime}</script>\n</body></html>\n`;
}
function flow(f,w,prev,next){
 const x=(id,row)=>row.indexOf(id)*1474+721;
 const starts=f.from.map(id=>x(id,prev)),ends=f.to.map(id=>x(id,next));
 const branch=starts.reduce((a,b)=>a+b,0)/starts.length;
 return `<div class="flow la-flow" data-from="${f.from.join(' ')}" data-to="${f.to.join(' ')}"><svg viewBox="0 0 ${w} 116" aria-hidden="true">${starts.map(v=>`<path d="M ${v} 0 V 30 H ${branch}"/>`).join('')}${ends.map(v=>`<path d="M ${branch} 30 V 84 H ${v} V 110"/><polygon points="${v-5},106 ${v+5},106 ${v},116"/>`).join('')}</svg><span class="la-flow-label">${esc(f.label)}</span></div>`;
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 try{const a=process.argv.slice(2),get=k=>a[a.indexOf(k)+1];if(!a.includes('--input')||!a.includes('--output'))throw Error('用法：node 生成浅色后台原型.mjs --input 数据.json --output 原型.html');const q=JSON.parse(fs.readFileSync(get('--input'),'utf8'));if(a.includes('--mode'))q.mode=get('--mode');fs.writeFileSync(get('--output'),renderDocument(q));console.log('已生成 '+path.resolve(get('--output')));}catch(e){console.error(e.message);process.exitCode=1;}
}
