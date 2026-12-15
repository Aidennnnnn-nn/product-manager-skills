/* 本地演示行为。不发送请求，不持久化数据，不推导业务规则。 */
window.__lightErrors=[];
addEventListener('error',e=>window.__lightErrors.push(e.message));
addEventListener('unhandledrejection',e=>window.__lightErrors.push(String(e.reason)));
(()=>{
 const active=document.documentElement.dataset.mode!=='static';
 const show=id=>{document.querySelectorAll('[data-screen]').forEach(n=>n.hidden=n.dataset.screen!==id);};
 const close=except=>document.querySelectorAll('.la-combobox').forEach(n=>{if(n===except)return;n.querySelector('[role=listbox]').hidden=true;n.querySelector('[role=combobox]').setAttribute('aria-expanded','false');});
 const open=box=>{close(box);box.querySelector('[role=listbox]').hidden=false;box.querySelector('[role=combobox]').setAttribute('aria-expanded','true');};
 document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!e.target.closest('.la-combobox'))close();if(!b||b.disabled||!active)return;
  if(b.matches('[role=combobox]')){const box=b.closest('.la-combobox');if(b.getAttribute('aria-expanded')==='true')close();else open(box);return;}
  if(b.matches('.la-option')){const box=b.closest('.la-combobox');box.dataset.value=b.dataset.value;box.querySelector('.la-selected-value').textContent=b.textContent;box.querySelectorAll('.la-option').forEach(o=>o.setAttribute('aria-selected',String(o===b)));close();box.querySelector('[role=combobox]').focus();return;}
  if(b.matches('.la-switch')){const value=b.getAttribute('aria-checked')!=='true';b.setAttribute('aria-checked',String(value));b.lastElementChild.textContent=value?'已开启':'已关闭';return;}
  if(b.dataset.go){show(b.dataset.go);return;}
  const p=b.closest('.la-panel');
  if(b.dataset.action==='reset')p.querySelectorAll('[data-filter]').forEach(n=>{if(n.matches('.la-combobox')){n.dataset.value=n.dataset.default;const selected=[...n.querySelectorAll('.la-option')].find(o=>o.dataset.value===n.dataset.default);n.querySelector('.la-selected-value').textContent=selected?.textContent||'请选择';n.querySelectorAll('.la-option').forEach(o=>o.setAttribute('aria-selected',String(o.dataset.value===n.dataset.default)));}else n.value=n.dataset.default;});
  if(['reset','query'].includes(b.dataset.action)){
   const terms=[...p.querySelectorAll('[data-filter]')].map(n=>[Number(n.dataset.filter),(n.matches('.la-combobox')?n.dataset.value:n.value).toLowerCase()]);
   p.querySelectorAll('tbody tr').forEach(row=>row.hidden=terms.some(([i,v])=>v&&!row.cells[i].textContent.toLowerCase().includes(v)));
   p.querySelector('[data-total]').textContent=p.querySelectorAll('tbody tr:not([hidden])').length;
  }
 });
 document.addEventListener('keydown',e=>{
  if(!active)return;const box=e.target.closest('.la-combobox');if(!box)return;
  const b=box.querySelector('[role=combobox]'),options=[...box.querySelectorAll('.la-option')];
  if(e.key==='Escape'){close();b.focus();e.preventDefault();}
  if(['ArrowDown','ArrowUp','Home','End'].includes(e.key)){
   e.preventDefault();open(box);let i=options.indexOf(document.activeElement);
   i=e.key==='Home'?0:e.key==='End'?options.length-1:e.key==='ArrowDown'?(i+1)%options.length:(i<=0?options.length-1:i-1);options[i].focus();
  }
  if(e.key==='Tab')close();
 });
 document.addEventListener('submit',e=>e.preventDefault());
})();
