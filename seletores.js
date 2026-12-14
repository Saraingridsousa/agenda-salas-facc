'use strict';
(() => {
 const addIcon='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="6" width="16" height="15" rx="3"/><path d="M8 3.5v5m8-5v5M4 11h16m-11 4h.01m3 0h.01m3 0h.01"/></svg>';
 const immediately=new Map();
 const at=s=>new Date(s+'T12:00:00Z'), fmt=d=>d.toISOString().slice(0,10);
 const shift=(s,n)=>{const d=at(s);d.setUTCDate(d.getUTCDate()+n);return fmt(d)};
 const month=(s,n)=>{const d=at(s),day=d.getUTCDate();d.setUTCDate(1);d.setUTCMonth(d.getUTCMonth()+n);const last=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,0)).getUTCDate();d.setUTCDate(Math.min(last,day));return fmt(d)};
 const label=(s,opts)=>at(s).toLocaleDateString('pt-BR',{...opts,timeZone:'UTC'});
 const valid=s=>/^\d{4}-\d\d-\d\d$/.test(s);
 const inRange=(el,s)=>(!valid(el.min)||s>=el.min)&&(!valid(el.max)||s<=el.max);
 let seq=0,active=null;
 function enhance(el){
  if(immediately.has(el))return;
  const wrap=document.createElement('span');wrap.className='facc-date-field';
  const button=document.createElement('button');button.type='button';button.className='facc-date-button';button.innerHTML=addIcon;
  button.setAttribute('aria-label','Abrir calendário');button.title='Abrir calendário';
  button.setAttribute('aria-haspopup','dialog');button.setAttribute('aria-expanded','false');
  el.before(wrap);wrap.append(el,button);immediately.set(el,button);
  button.addEventListener('click',()=>active?.input===el?close(true):open(el,button));
 }
 function refresh(){
  for(const [el] of immediately)if(!el.isConnected){if(active?.input===el)close(false);immediately.delete(el);}
  document.querySelectorAll('input[type=date]').forEach(enhance);
 }
 function open(input,button){
  close(false);
  if(input.disabled||input.readOnly)return;
  const today=todayBrasilia();
  let cursor=valid(input.value)?input.value:today;
  if(valid(input.min)&&cursor<input.min)cursor=input.min;
  if(valid(input.max)&&cursor>input.max)cursor=input.max;
  const panel=document.createElement('section');panel.setAttribute('role','dialog');panel.setAttribute('aria-label','Escolher data');panel.tabIndex=-1;
  panel.className='facc-picker';panel.id='facc-picker-'+ ++seq;
  (input.closest('dialog')||document.body).append(panel);
  const pop=typeof panel.showPopover==='function';if(pop){panel.setAttribute('popover','manual');panel.showPopover();}
  button.setAttribute('aria-expanded','true');button.setAttribute('aria-controls',panel.id);
  active={input,button,panel,shown:cursor.slice(0,7)+'-01',cursor,pop};
  draw('day');
 }
 function close(back){
  if(!active)return;
  const q=active;active=null;q.button.setAttribute('aria-expanded','false');q.button.removeAttribute('aria-controls');
  if(q.pop&&q.panel.matches(':popover-open'))q.panel.hidePopover();q.panel.remove();if(back&&q.button.isConnected)q.button.focus({preventScroll:true});
 }
 function position(){
  if(!active)return;
  const {panel,button}=active;
  const r=button.parentElement.getBoundingClientRect(), width=panel.offsetWidth,height=panel.offsetHeight;
  panel.style.left=Math.max(8,Math.min(r.left,innerWidth-width-8))+'px';
  panel.style.top=Math.max(8,Math.min(r.bottom+height+12<=innerHeight?r.bottom+7:Math.max(8,r.top-height-7),innerHeight-height-8))+'px';
 }
 function draw(focus){
  const {panel,input,shown,cursor}=active, today=todayBrasilia();
  const grid=shift(shown,-(at(shown).getUTCDay()+6)%7), count=Math.ceil((at(month(shown,1))-at(grid))/604800000)*7;
  const accessibleDate=s=>label(s,{weekday:'long',day:'numeric',month:'long',year:'numeric'});
  let html='<div class="picker-head"><button class="picker-nav" type="button" data-turn="-1" aria-label="Mês anterior">‹</button><strong role="status">'+label(shown,{month:'long',year:'numeric'})+'</strong><button class="picker-nav" type="button" data-turn="1" aria-label="Próximo mês">›</button></div><div class="picker-grid">';
  html+=['Seg','Ter','Qua','Qui','Sex','Sáb','Dom'].map(x=>'<span aria-hidden="true">'+x+'</span>').join('');
  for(let i=0;i<count;i++){
   const s=shift(grid,i), picked=s===input.value, other=s.slice(0,7)!==shown.slice(0,7), allowed=inRange(input,s);
   html+='<button type="button" class="picker-day'+(other?' picker-other':'')+(s===today?' picker-today':'')+'" data-date="'+s+'" aria-label="'+accessibleDate(s)+'" aria-pressed="'+picked+'" tabindex="'+(s===cursor?'0':'-1')+'"'+(allowed?'':' disabled')+'>'+Number(s.slice(-2))+'</button>';
  }
  html+='</div><div class="picker-foot"><button type="button" data-now '+(inRange(input,today)?'':'disabled')+'>Hoje</button><button type="button" data-close>Fechar</button></div>';panel.innerHTML=html;
  position();
  const target=focus==='day'?panel.querySelector('[data-date="'+cursor+'"]:not(:disabled)'):panel.querySelector('[data-turn="'+focus+'"]');
  (target||panel.querySelector('.picker-day:not(:disabled)')||panel).focus({preventScroll:true});
 }
 function accept(s){
  const {input}=active;if(!inRange(input,s))return;input.value=s;close(true);
  input.dispatchEvent(new Event('input',{bubbles:true}));input.dispatchEvent(new Event('change',{bubbles:true}));
 }
 document.addEventListener('click',e=>{
  if(!active)return;const {panel,button}=active;
  if(panel.contains(e.target)){
   const picked=e.target.closest('[data-date]'),t=e.target.closest('[data-turn]');
   if(picked)accept(picked.dataset.date);
   else if(t){const n=Number(t.dataset.turn);active.shown=month(active.shown,n);active.cursor=active.shown;draw(n)}
   else if(e.target.closest('[data-now]'))accept(todayBrasilia());
   else if(e.target.closest('[data-close]'))close(true);
  }else if(!button.contains(e.target))close(false);
 });
 document.addEventListener('keydown',e=>{
  if(!active)return;
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close(true);return}
  if(!active.panel.contains(e.target)||!e.target.classList.contains('picker-day'))return;
  const from=e.target.dataset.date, delta={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7,Home:-((at(from).getUTCDay()+6)%7),End:6-(at(from).getUTCDay()+6)%7}[e.key];
  if(delta===undefined&&e.key!=='PageUp'&&e.key!=='PageDown')return;
  e.preventDefault();
  const target=delta===undefined?month(from,e.key==='PageUp'?-1:1):shift(from,delta);
  if(!inRange(active.input,target))return;
  active.shown=target.slice(0,7)+'-01';active.cursor=target;draw('day');
 },true);
 document.addEventListener('focusin',e=>{if(active&&!active.panel.contains(e.target)&&!active.button.contains(e.target))close(false)});
 window.addEventListener('resize',position);
 window.addEventListener('scroll',position,true);
 new MutationObserver(m=>{if(m.some(x=>[...x.addedNodes,...x.removedNodes].some(n=>n.nodeType===1&&(n.matches('input[type=date]')||n.querySelector('input[type=date]')))))refresh()}).observe(document.body,{childList:true,subtree:true});
 refresh();
})();
