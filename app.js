'use strict';
const $=id=>document.getElementById(id), root=$('modal'), body=$('modalBody');
const KEY='agenda-facc-publica-v1', TYPES={aula:'Aula',reuniao:'Reunião',prova:'Prova',evento:'Evento'};
const wd=['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'];
const iso=x=>x.toISOString().slice(0,10), asDate=x=>new Date(x+'T12:00:00Z'), add=(x,n)=>{const d=asDate(x);d.setUTCDate(d.getUTCDate()+n);return iso(d)}, weekday=x=>asDate(x).getUTCDay(), daysBetween=(a,b)=>Math.round((asDate(b)-asDate(a))/86400000);
const shiftMonth=(x,step)=>{const d=asDate(x), day=d.getUTCDate();d.setUTCDate(1);d.setUTCMonth(d.getUTCMonth()+step);const last=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,0)).getUTCDate();d.setUTCDate(Math.min(day,last));return iso(d)};
const short=x=>asDate(x).toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit',timeZone:'UTC'}), long=x=>asDate(x).toLocaleDateString('pt-BR',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'});
const mins=x=>Number(x.slice(0,2))*60+Number(x.slice(3)), sane=(s,e)=>s&&e&&s<e&&s>='07:00'&&e<='23:00';
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const id=()=>String(Date.now())+'-'+Math.random().toString(36).slice(2,9);
const seedRooms=[{id:'r101',name:'Sala 101',capacity:40},{id:'r102',name:'Sala 102',capacity:35},{id:'r103',name:'Sala 103',capacity:45},{id:'lab',name:'Laboratório',capacity:24},{id:'aud',name:'Auditório',capacity:80}];
const seedPeople=['Docente 1 (exemplo)','Docente 2 (exemplo)','Docente 3 (exemplo)','Docente 4 (exemplo)','Secretaria (exemplo)'];
function seed(){
 const base=todayBrasilia();
 const seeds=[
 ['r101','08:00','10:00','aula','Gestão de Projetos',0,true],['r101','14:00','16:00','aula','Teoria das Organizações',2,true],['r102','10:00','12:00','prova','Avaliação de Finanças',1,false],['r102','15:00','17:00','aula','Gestão Pública',3,true],['r103','09:00','11:00','aula','Métodos Quantitativos',3,true],['lab','12:00','14:00','aula','Oficina de Planilhas',1,true],['lab','18:00','20:00','evento','Laboratório aberto',4,false],['aud','10:00','12:00','reuniao','Reunião de coordenação',4,false],['aud','16:00','19:00','evento','Semana de Administração',4,false]];
 const events=seeds.flatMap(([room,start,end,type,title,person,rec],i)=>(rec?[0,7,14,21]:[0]).map((n,j)=>({id:'e'+i+'-'+j,room,start,end,type,title,person:seedPeople[person],date:add(base,n),series:rec?'s'+i:null,rule:rec?'Semanal':null})));
 events.push({id:'especial',room:'r103',start:'14:00',end:'16:00',type:'reuniao',title:'Reunião de colegiado',person:seedPeople[4],date:add(base,7),series:null,rule:null});
 for(let n=-3;n<=2;n++)if(n)events.push({id:'semana'+n,room:'r102',start:'09:00',end:'11:00',type:'aula',title:'Fundamentos de Administração',person:seedPeople[0],date:add(base,n),series:null,rule:null});
 return {rooms:seedRooms,people:seedPeople,events,history:[]};
}
const todayBrasilia=()=>{const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());const get=key=>parts.find(p=>p.type===key).value;return get('year')+'-'+get('month')+'-'+get('day')};
let db=seed(), admin=false, date=todayBrasilia(), view='day', turnoAtivo='todos';try{const saved=JSON.parse(localStorage.getItem(KEY));if(saved?.rooms?.length&&Array.isArray(saved.events)&&Array.isArray(saved.people)&&Array.isArray(saved.history))db=saved}catch{}
function save(message, registrarNoHistorico=true){if(registrarNoHistorico){db.history.unshift({message,when:new Date().toLocaleString('pt-BR')});db.history.splice(12);}try{localStorage.setItem(KEY,JSON.stringify(db));toast(message)}catch{toast(message+' Alteração só nesta aba.')} render()}
let toastTimer;
function toast(t){$('toast').textContent=t;$('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,3600)}
function open(title,content,label='AGENDA DE SALAS'){ $('modalTitle').textContent=title;$('modalLabel').textContent=label;body.innerHTML=content;if(!root.open)root.showModal();root.scrollTop=0;}
const blocosDemo=Object.freeze({r101:'Bloco A',r102:'Bloco A',r103:'Bloco B',lab:'Bloco B',aud:'Bloco C'});
const normalizarBloco=valor=>{const s=String(valor||'').trim().replace(/\s+/g,' '), letra=s.match(/^(?:bloco )?([a-z])$/i);return letra?'Bloco '+letra[1].toUpperCase():s};
const blocoDaSala=r=>r.bloco|| (Object.hasOwn(blocosDemo,r.id)?blocosDemo[r.id]:'');
const detalheBloco=r=>blocoDaSala(r)||'Bloco não informado';
const nomeLocal=r=>r.name+' · '+detalheBloco(r);
function roomsOptions(selected=''){return db.rooms.map(r=>'<option value="'+esc(r.id)+'" '+(r.id===selected?'selected':'')+'>'+esc(nomeLocal(r))+' · '+r.capacity+' lugares</option>').join('')}
function roomName(k){const r=db.rooms.find(x=>x.id===k);return r?nomeLocal(r):'Sala'}
function typeOptions(){return Object.entries(TYPES).map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join('')}
function option(k,v,s){return '<option value="'+k+'" '+(s===k?'selected':'')+'>'+v+'</option>'}
function roomLabel(r){return '<div class="room-label"><strong>'+esc(r.name)+'</strong><span class="room-block">'+esc(detalheBloco(r))+'</span><small>'+r.capacity+' lugares</small></div>'}
function block(e,faixa){
 const ponto=faixa?TurnosAgenda.posicao(e,faixa):null;
 return '<button class="booking '+e.type+'" data-cor="'+corEvento(e)+'" data-event="'+esc(e.id)+'" '+(ponto?'style="left:'+ponto.left+'%;width:calc('+ponto.width+'% - 2px)"':'')+' aria-label="'+esc(e.start+' a '+e.end+' · '+e.title+' · '+roomName(e.room)+(e.series?' · Recorrente':''))+'" title="'+esc(e.title)+'"><strong>'+esc(e.title)+'</strong><small>'+e.start+'–'+e.end+(e.series?' · Repetição':'')+'</small></button>';
}
function render(){
 $('date').value=date;$('mode').textContent=admin?'Secretaria':'Modo consulta';const access=$('access'), accessLabel=admin?'Voltar à consulta':'Área da secretaria';access.setAttribute('aria-label',accessLabel);access.title=accessLabel;access.querySelector('.access-lock').toggleAttribute('hidden',admin);access.querySelector('.access-exit').toggleAttribute('hidden',!admin);
 $('new').hidden=!admin;$('adminPanel').hidden=!admin;
 $('day').setAttribute('aria-pressed',String(view==='day'));$('week').setAttribute('aria-pressed',String(view==='week'));$('month').setAttribute('aria-pressed',String(view==='month'));
 const rf=$('roomFilter').value, tf=$('typeFilter').value;$('roomFilter').innerHTML='<option value="">Todas as salas</option>'+roomsOptions();$('roomFilter').value=rf;
 const rooms=db.rooms.filter(r=>!rf||r.id===rf), all=db.events.filter(e=>(!tf||e.type===tf)&&rooms.some(r=>r.id===e.room));
 const faixa=TurnosAgenda.turno(view==='month'?'todos':turnoAtivo), agenda=all.filter(e=>TurnosAgenda.inclui(e,faixa));
 const filtrosTurno=$('turnosAgenda');filtrosTurno.hidden=view==='month';
 filtrosTurno.querySelectorAll('[data-turno]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.turno===turnoAtivo)));
 const today=agenda.filter(e=>e.date===date), start=add(date,-(weekday(date)+6)%7);
 $('nRooms').textContent=rooms.length;$('nBookings').textContent=today.length;$('nRecurring').textContent=today.filter(e=>e.series).length;
 $('calendar-title').textContent=view==='day'?long(date):view==='week'?'Semana de '+short(start)+' a '+short(add(start,6)):asDate(date).toLocaleDateString('pt-BR',{month:'long',year:'numeric',timeZone:'UTC'});
 if(view==='day'){
  const horas=TurnosAgenda.marcadores(faixa);
  $('calendar').innerHTML='<div class="timeline'+(turnoAtivo==='todos'?'':' timeline-turno')+'" style="--intervalos:'+horas.length+'"><div class="t-row t-head"><div class="room-label">Sala</div><div class="ribbon">'+horas.map(h=>'<span>'+h+'</span>').join('')+'</div></div>'+rooms.map(r=>'<div class="t-row">'+roomLabel(r)+'<div class="ribbon">'+today.filter(e=>e.room===r.id).sort((a,b)=>a.start.localeCompare(b.start)).map(e=>block(e,faixa)).join('')+'</div></div>').join('')+'</div>'+(today.length?'':'<p class="empty">Nenhuma reserva com os filtros nesta data e turno.</p>');
 }else if(view==='week'){
  const ds=Array.from({length:7},(_,i)=>add(start,i));$('calendar').innerHTML='<div class="week-grid"><div class="room-label heading">Sala</div>'+ds.map(d=>'<div class="heading">'+wd[weekday(d)]+' · '+short(d)+'</div>').join('')+rooms.map(r=>roomLabel(r)+ds.map(d=>'<div>'+agenda.filter(e=>e.room===r.id&&e.date===d).sort((a,b)=>a.start.localeCompare(b.start)).map(e=>block(e,false)).join('')+'</div>').join('')).join('')+'</div>';
 }else{
  const first=date.slice(0,7)+'-01', after=shiftMonth(first,1), grid=add(first,-(weekday(first)+6)%7), len=Math.ceil(daysBetween(grid,after)/7)*7;
  const days=Array.from({length:len},(_,i)=>add(grid,i)), prefix=first.slice(0,7);
  $('calendar').innerHTML='<div class="month-grid">'+[1,2,3,4,5,6,0].map(d=>'<div class="month-weekday">'+wd[d]+'</div>').join('')+days.map(d=>{
   const sessions=all.filter(e=>e.date===d).sort((a,b)=>a.start.localeCompare(b.start)), inside=d.startsWith(prefix), total=sessions.length;
   const counts=total+' '+(total===1?'reserva':'reservas');
   return '<button type="button" class="month-cell'+(inside?'':' other-month')+'" data-day="'+d+'" aria-label="'+long(d)+', '+counts+'"'+(d===date?' aria-current="date"':'')+'><span class="month-daynum">'+Number(d.slice(-2))+'</span>'+(total?'<span class="month-count"><b>'+total+'</b><span> '+(total===1?'reserva':'reservas')+'</span></span><span class="month-example">'+sessions.slice(0,2).map(e=>'<span class="'+e.type+'" data-cor="'+corEvento(e)+'"><i aria-hidden="true"></i>'+e.start+' '+esc(e.title)+'</span>').join('')+'</span>':'')+'</button>';
  }).join('')+'</div><p class="month-hint">Selecione um dia pra abrir a agenda detalhada.</p>';
 }
 $('roomRegistry').innerHTML=db.rooms.map(r=>'<li>'+esc(nomeLocal(r))+' · '+r.capacity+' lugares</li>').join(''); $('peopleRegistry').innerHTML=db.people.map(p=>'<li>'+esc(p)+'</li>').join('');
 const historico=db.history.filter(h=>!h.message.startsWith('Devolução registrada:'));
 $('history').innerHTML=historico.length?historico.map(h=>'<li>'+esc(h.message)+' <small>('+esc(h.when)+')</small></li>').join(''):'<li>Nenhuma alteração nesta demonstração.</li>';
 if(typeof renderKeys==='function')renderKeys();
}
const finish='<div class="error" role="alert" id="formError" hidden></div>';
const setError=t=>{const x=$('formError');x.textContent=t;x.hidden=false;x.scrollIntoView({block:'nearest'})};
const calendarForm=(search,dateValue,start='14:00',end='16:00')=>'<label>Data '+(search?'inicial':'da reserva')+'<input required type="date" name="date" value="'+dateValue+'"></label><label>Início<input required type="time" min="07:00" max="22:59" name="start" value="'+start+'"></label><label>Fim<input required type="time" min="07:01" max="23:00" name="end" value="'+end+'"></label>';
function recFields(){
 return '<label>Repetir<select name="repeat"><option value="none">Não repetir</option><option value="week">Toda semana</option><option value="fortnight">A cada duas semanas</option></select></label><fieldset id="repeatDays" hidden><legend>Dias da semana</legend><div class="days">'+[1,2,3,4,5,6,0].map(d=>'<label><input type="checkbox" name="weekday" value="'+d+'">'+wd[d]+'</label>').join('')+'</div></fieldset><label id="endKind" hidden>Termina<select name="endKind"><option value="date">Em uma data</option><option value="count">Após um número de ocorrências</option></select></label><label id="repeatUntil" hidden>Último dia<input type="date" name="until"></label><label id="repeatCount" hidden>Ocorrências<input type="number" min="1" max="60" name="count" value="4"></label>';
}
function wireRec(form){
 if(!form.elements.repeat)return;
 const {repeat,date,endKind,until,count}=form.elements;
 function sync(){let yes=repeat.value!=='none', d=endKind.value==='date';$('repeatDays').hidden=!yes;$('endKind').hidden=!yes;$('repeatUntil').hidden=!yes||!d;$('repeatCount').hidden=!yes||d;until.required=yes&&d;count.required=yes&&!d;until.min=date.value;if(!until.value||until.value<date.value)until.value=add(date.value,28)}
 function mark(){ if(date.value)form.querySelectorAll('[name=weekday]').forEach(x=>x.checked=Number(x.value)===weekday(date.value)); }
 mark();sync();repeat.addEventListener('change',sync);endKind.addEventListener('change',sync);date.addEventListener('change',()=>{mark();sync()});
}
function dateSeries(f){
 const first=f.get('date'), repeat=f.get('repeat');
 if(!first)throw Error('Escolha a data.');
 if(!repeat||repeat==='none')return [first];
 const selections=f.getAll('weekday').map(Number);if(!selections.length)throw Error('Escolha pelo menos um dia da semana.');
 const useDate=f.get('endKind')==='date', last=useDate?f.get('until'):add(first,366), count=useDate?Infinity:Number(f.get('count'));
 if(!last||last<first||daysBetween(first,last)>366)throw Error('Escolha uma data final entre a primeira data e um ano depois.');
 if(!useDate&&(!Number.isInteger(count)||count<1||count>60))throw Error('Use de 1 a 60 ocorrências.');
 const firstWeek=add(first,-(weekday(first)+6)%7), step=repeat==='fortnight'?2:1, out=[];
 for(let d=first;d<=last&&out.length<count;d=add(d,1)){
  if(Math.floor(daysBetween(firstWeek,d)/7)%step===0&&selections.includes(weekday(d)))out.push(d);
  if(out.length>60)throw Error('Reduza o período para até 60 ocorrências.');
 }
 if(!out.length)throw Error('Não há ocorrências nos dias selecionados.');
 if(!useDate&&out.length<count)throw Error('Esse total de ocorrências ultrapassa um ano. Diminua a quantidade.');
 return out;
}
const overlap=(a,b)=>a.room===b.room&&a.date===b.date&&a.start<b.end&&b.start<a.end;
const conflicts=(e,ignore=[])=>db.events.filter(v=>!ignore.includes(v.id)&&overlap(e,v));
function ajustarFimDaBusca(inicio, fim, aviso){
 const temInicio=/^\d{2}:\d{2}$/.test(inicio.value);
 const minutos=temInicio ? mins(inicio.value)+1 : 421;
 fim.min=String(Math.floor(minutos/60)).padStart(2,'0')+':'+String(minutos%60).padStart(2,'0');
 if(temInicio&&fim.value&&fim.value<=inicio.value){
  fim.value='';
  aviso.textContent='Escolha um horário de fim depois do início.';
 }else if(fim.value||!temInicio){
  aviso.textContent='';
 }
}
function search(){
 const searchModes='<fieldset class="wide availability-modes"><legend>Como você quer buscar?</legend><div><label><input type="radio" name="availabilityMode" value="day" checked>Por dia</label><label><input type="radio" name="availabilityMode" value="time">Por horário</label></div></fieldset>';
 const searchDate='<label>Data da consulta<input required type="date" name="date" value="'+esc(date)+'"></label>';
 const hours='<div class="formgrid wide availability-hours" id="availabilityHours" hidden><label>Início<input required type="time" name="start" min="07:00" max="22:59" value="14:00"></label><label>Fim<input required type="time" name="end" min="07:01" max="23:00" value="16:00" aria-describedby="availabilityTimeHint"></label><p class="wide muted" id="availabilityTimeHint" role="status"></p></div>';
 open('Buscar sala livre','<p class="muted">Veja os horários livres de todas as salas em um dia ou busque por um intervalo específico.</p><form id="searchForm"><div class="formgrid">'+searchModes+searchDate+'<label>Capacidade mínima<input type="number" name="capacity" min="1" max="999" placeholder="Qualquer capacidade"></label>'+hours+'</div>'+finish+'<div class="dialog-actions"><button type="button" class="outline" id="availabilityToday">Hoje</button><button class="primary">Buscar disponibilidade</button></div></form><div id="results" class="results" aria-live="polite" hidden></div>');
 const form=$('searchForm'), result=$('results'), hoursPanel=$('availabilityHours');
 const {start,end}=form.elements, timeHint=$('availabilityTimeHint');
 const ajustarHorario=()=>ajustarFimDaBusca(start,end,timeHint);
 for(const field of [start,end]){
  field.addEventListener('input',ajustarHorario);
  field.addEventListener('change',ajustarHorario);
 }
 ajustarHorario();
 function clear(){result.hidden=true;$('formError').hidden=true;}
 function mode(){
   const day=form.elements.availabilityMode.value==='day';hoursPanel.hidden=day;
   hoursPanel.querySelectorAll('input,select').forEach(field=>field.disabled=day);
   clear();
 }
 form.querySelectorAll('[name="availabilityMode"]').forEach(r=>r.onchange=mode);
 form.addEventListener('input',clear);
 form.addEventListener('change',clear);
 $('availabilityToday').onclick=()=>{form.elements.date.value=todayBrasilia();form.elements.date.dispatchEvent(new Event('change',{bubbles:true}));form.requestSubmit()};
 mode();
 form.onsubmit=e=>{e.preventDefault();const f=new FormData(form);clear();
 try{
  if (f.get('availabilityMode')==='day'){
   const dia=f.get('date');if(!dia)throw Error('Escolha a data.');
   const minimum=Number(f.get('capacity'));
   const {faixasLivres,abertura,fechamento}=AgendaDisponibilidade;
   const eventosDoDia=db.events.filter(evento=>evento.date===dia);
   const matches=db.rooms.filter(room=>room.capacity>=minimum)
    .map(room=>({room,free:faixasLivres(eventosDoDia.filter(evento=>evento.room===room.id))}));
   const disponiveis=matches.filter(x=>x.free.length>0).length;
   const totalLivre=matches.filter(x=>x.free.length===1&&x.free[0].start===abertura&&x.free[0].end===fechamento).length;
   const resumo=disponiveis===1?'1 sala com horário livre':disponiveis+' salas com horário livre';
   result.innerHTML='<h3>'+resumo+'</h3><p class="muted">'+long(dia)+' · '+abertura+'–'+fechamento+(totalLivre?' · '+totalLivre+' livre'+(totalLivre===1?'':'s')+' o dia todo':'')+'</p>'+
    (matches.sort((a,b)=>Number(b.free.length>0)-Number(a.free.length>0)).map(({room,free})=>
     '<article><div class="room-result"><div><strong>'+esc(room.name)+'</strong><p>'+esc(detalheBloco(room))+' · '+room.capacity+' lugares'+(!free.length?' · Sem horário livre':'')+'</p></div></div>'+
     (free.length?'<ul class="availability-slots" aria-label="Horários livres">'+free.map(({start,end})=>'<li>'+
      (admin?'<button type="button" class="availability-slot" data-room="'+esc(room.id)+'" data-start="'+start+'" data-end="'+end+'" aria-label="Reservar '+esc(nomeLocal(room))+' de '+start+' a '+end+'">'+start+'–'+end+'</button>':'<span class="availability-slot">'+start+'–'+end+'</span>')+'</li>').join('')+'</ul>':'')+'</article>').join('')||'<p>Nenhuma sala tem a capacidade indicada.</p>');
   result.hidden=false;
   result.querySelectorAll('[data-room]').forEach(b=>b.onclick=()=>bookingForm(null,{room:b.dataset.room,date:dia,start:b.dataset.start,end:b.dataset.end}));
   return;
  }
  const dia=f.get('date'),start=f.get('start'),end=f.get('end');
  if(!dia)throw Error('Escolha a data.');
  if(!sane(start,end))throw Error('Escolha um intervalo válido, entre 07h e 23h.');
  const capacity=Number(f.get('capacity')), suitable=db.rooms.filter(r=>r.capacity>=capacity);
  const match=suitable.map(r=>({r,blocked:conflicts({room:r.id,date:dia,start,end})})).sort((a,b)=>a.blocked.length-b.blocked.length);
  const livres=match.filter(x=>!x.blocked.length).length;
  result.hidden=false;
  result.innerHTML='<h3>'+(livres===1?'1 sala livre':livres+' salas livres')+' no horário</h3><p class="muted">'+long(dia)+' · '+start+'–'+end+'</p>'+
   (match.map(({r,blocked})=>'<article><div class="room-result"><div><strong>'+esc(r.name)+'</strong><p>'+esc(detalheBloco(r))+' · '+r.capacity+' lugares · '+(blocked.length?'Ocupada no intervalo':'Livre durante todo o intervalo')+'</p></div>'+
    (!blocked.length&&admin?'<button type="button" class="outline" data-reserve="'+esc(r.id)+'">Reservar</button>':'')+'</div>'+
    (blocked.length?'<details><summary>Ver horários ocupados</summary><ul>'+blocked.map(v=>'<li>'+esc(TYPES[v.type]||v.title)+' · '+v.start+'–'+v.end+'</li>').join('')+'</ul></details>':'')+'</article>').join('')||'<p>Nenhuma sala tem a capacidade indicada.</p>');
  result.querySelectorAll('[data-reserve]').forEach(b=>b.onclick=()=>bookingForm(null,{room:b.dataset.reserve,date:dia,start,end}));
 }catch(x){setError(x.message)}
 };
}
function showDetails(e){
 const count=e.series?db.events.filter(a=>a.series===e.series).length:0;
 open(e.title,'<dl class="details"><div><dt>Sala</dt><dd>'+esc(roomName(e.room))+'</dd></div><div><dt>Tipo de atividade</dt><dd>'+TYPES[e.type]+'</dd></div><div><dt>Dia e horário</dt><dd>'+long(e.date)+' · '+e.start+'–'+e.end+'</dd></div><div><dt>Responsável</dt><dd>'+esc(e.person)+'</dd></div><div><dt>Cor do card</dt><dd>'+(PALETA[corEvento(e)]?.[0]||'Padrão da atividade')+'</dd></div><div><dt>Recorrência</dt><dd>'+(e.series?esc(e.rule||'Recorrente')+' · '+count+' ocorrências':'Não se repete')+'</dd></div></dl>'+(admin?'<div class="dialog-actions"><button class="danger" id="remove">Cancelar reserva</button><button class="primary" id="edit">Editar ou transferir</button></div>':'<p class="hint">Na consulta, as reservas são somente para leitura.</p>'));
 if(admin){$('edit').onclick=()=>bookingForm(e);$('remove').onclick=()=>remove(e);}
}
function scoped(e,scope){
 if(!e.series||scope==='one')return [e];
 return db.events.filter(x=>x.series===e.series&&(scope==='all'||x.date>=e.date));
}
function scopeField(e){return e?.series?'<label class="wide">Aplicar a<select name="scope">'+option('one','Só este dia','one')+option('future','Este dia e os próximos')+option('all','Toda a série')+'</select></label>':''}
function campoCor(valor){
 const cor=corValida(valor);
 return '<fieldset class="wide color-picker"><legend>Cor do card</legend><div class="color-choices">'+
  [['','Padrão da atividade'],...Object.entries(PALETA).map(([id,c])=>[id,c[0]])].map(([id,nome])=>
  '<label class="color-choice" title="'+nome+'"><input type="radio" name="cor" value="'+id+'" '+(id===cor?'checked':'')+'><span class="color-dot" data-cor="'+id+'" aria-hidden="true"></span><span class="sr">'+nome+'</span></label>').join('')+
  '</div></fieldset>';
}
function bookingForm(old, preset={}){
 if(!admin)return;
 const x=old||preset;
 open(old?'Editar ou transferir reserva':'Nova reserva','<form id="bookingForm"><div class="formgrid"><label class="wide">Nome da atividade<input required maxlength="70" name="title" value="'+esc(x.title)+'" placeholder="Ex.: Aula de Gestão de Projetos"></label><label>Sala<select name="room">'+roomsOptions(x.room)+'</select></label><label>Tipo de atividade<select name="type">'+typeOptions()+'</select></label>'+ReservaResponsaveis.campo+''+calendarForm(false,x.date||date,x.start,x.end)+campoCor(x.cor)+(old?scopeField(old):recFields())+'</div>'+finish+'<div class="dialog-actions"><button class="primary">'+(old?'Salvar alteração':'Salvar reserva')+'</button></div></form>','SECRETARIA');
 const form=$('bookingForm'), responsavel=ReservaResponsaveis.ligar(form,db.people,x.person);if(x.type)form.elements.type.value=x.type;wireRec(form);
 form.onsubmit=e=>{
  e.preventDefault();if(!admin)return;const f=new FormData(form);$('formError').hidden=true;
  try{
   const start=f.get('start'),end=f.get('end'),scope=f.get('scope')||'one',title=f.get('title').trim();if(!title)throw Error('Informe o nome da atividade.');if(!sane(start,end))throw Error('Escolha um intervalo válido, entre 07h e 23h.');
   const person=responsavel();if(!person)throw Error('Escolha um professor ou responsável da lista.');
   const fields={start,end,title,room:f.get('room'),type:f.get('type'),person,cor:corValida(f.get('cor'))};
   const oldSet=old?scoped(old,scope):[], ignore=oldSet.map(x=>x.id), nextDate=f.get('date');
   let changes;
   if(old){
    const delta=daysBetween(old.date,nextDate), updatedSeries=old.series&&scope==='future'?id():old.series;
    changes=oldSet.map(v=>({...v,...fields,date:add(v.date,delta),series:updatedSeries}));
   }else{
    const d=dateSeries(f),rep=f.get('repeat'),series=rep!=='none'?id():null;
    changes=d.map(date=>({id:id(),...fields,date,series,rule:series?(rep==='fortnight'?'Quinzenal':'Semanal'):null}));
   }
   const errors=changes.flatMap((v,i)=>conflicts(v,ignore).map(c=>short(v.date)+': '+roomName(v.room)+' já tem '+c.title+' ('+c.start+'–'+c.end+').').concat(changes.slice(0,i).some(c=>overlap(v,c))?[short(v.date)+': duas ocorrências ficariam no mesmo horário.']:[]));
   if(errors.length)throw Error(errors.slice(0,4).join(' ')+(errors.length>4?' Há mais conflitos.':'')+' Nenhuma alteração foi salva.');
   db.events=db.events.filter(v=>!ignore.includes(v.id)).concat(changes);date=nextDate;$('roomFilter').value='';$('typeFilter').value='';root.close();save(old?'Reserva atualizada.':'Reserva criada.');
  }catch(ex){setError(ex.message)}
 };
}
function remove(e){
 if(!admin)return;
 open('Cancelar reserva','<p>Esta alteração vale só para a agenda de demonstração.</p><form id="removeForm"><div class="formgrid">'+scopeField(e)+'</div><div class="dialog-actions"><button class="danger">Confirmar cancelamento</button></div></form>','SECRETARIA');
 $('removeForm').onsubmit=ev=>{ev.preventDefault();if(!admin)return;const scope=new FormData(ev.target).get('scope')||'one', removed=scoped(e,scope).map(v=>v.id);db.events=db.events.filter(v=>!removed.includes(v.id));root.close();save('Reserva cancelada.');};
}
function registry(isRoom){
 if(!admin)return;
 open(isRoom?'Cadastrar sala':'Cadastrar responsável','<form id="reg"><div class="formgrid"><label class="wide">'+(isRoom?'Nome da sala':'Nome do responsável')+'<input required maxlength="65" name="name" placeholder="'+(isRoom?'Ex.: Sala 201':'Ex.: Professora Ana')+'"></label>'+(isRoom?'<label>Bloco<input required name="bloco" maxlength="45" placeholder="Ex.: Bloco A" list="blocosSala"><datalist id="blocosSala">'+[...new Set([...Object.values(blocosDemo),...db.rooms.map(blocoDaSala).filter(Boolean)])].map(b=>'<option value="'+esc(b)+'"></option>').join('')+'</datalist></label><label>Capacidade<input required type="number" name="capacity" min="1" max="999"></label>':'')+'</div>'+finish+'<div class="dialog-actions"><button class="primary">Salvar cadastro</button></div></form>','SECRETARIA');
 $('reg').onsubmit=e=>{e.preventDefault();if(!admin)return;const f=new FormData(e.target),name=f.get('name').trim();if(!name)return setError('Informe um nome.');const bloco=isRoom?normalizarBloco(f.get('bloco')):'';if(isRoom&&!bloco)return setError('Informe o bloco da sala.');const norm=s=>String(s).toLocaleLowerCase('pt-BR');const known=isRoom?db.rooms.filter(r=>norm(blocoDaSala(r))===norm(bloco)).map(r=>r.name):db.people;if(known.some(n=>norm(n)===norm(name)))return setError(isRoom?'Já existe uma sala com esse nome nesse bloco.':'Já existe um cadastro com esse nome.');if(isRoom)db.rooms.push({id:id(),name,bloco,capacity:Number(f.get('capacity'))});else db.people.push(name);root.close();save(isRoom?'Sala cadastrada.':'Responsável cadastrado.');};
}
$('access').onclick=()=>{
 if(admin){admin=false;render();toast('Modo consulta');return}
 open('Área da secretaria', `<p>Use a senha de demonstração. As alterações só ficam neste navegador.</p>
 <form id="secretaryDemoForm" autocomplete="off"><div class="formgrid">
 <div class="wide secretary-password-group"><label for="secretaryDemoPassword">Senha de demonstração</label>
 <div class="secretary-password-field"><input id="secretaryDemoPassword" type="password" required autocomplete="off" autocapitalize="characters" spellcheck="false" aria-describedby="secretaryDemoError"><button type="button" class="secretary-password-toggle" id="toggleSecretaryDemo" aria-controls="secretaryDemoPassword" aria-label="Mostrar senha" aria-pressed="false" title="Mostrar senha"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z"/><circle cx="12" cy="12" r="2.5"/><path id="secretaryDemoSlash" d="M4 4l16 16" style="display:none"/></svg></button></div></div>
 <p id="secretaryDemoError" class="wide" role="status" aria-live="polite" hidden></p>
 </div><div class="dialog-actions"><button type="submit" class="primary">Entrar</button></div></form>`);
 const password=$('secretaryDemoPassword'), toggle=$('toggleSecretaryDemo'), error=$('secretaryDemoError');
 toggle.onclick=()=>{const show=password.type==='password';password.type=show?'text':'password';toggle.setAttribute('aria-pressed',String(show));toggle.title=show?'Ocultar senha':'Mostrar senha';toggle.setAttribute('aria-label',toggle.title);$('secretaryDemoSlash').style.display=show?'':'none';};
 password.oninput=()=>{error.hidden=true;error.textContent='';password.removeAttribute('aria-invalid');};
 $('secretaryDemoForm').onsubmit=e=>{
  e.preventDefault();
  // Código público de demonstração. Não é autenticação nem uma credencial institucional.
  if(password.value!=='FACCUFJF'){error.hidden=false;error.textContent='Senha de demonstração incorreta.';password.setAttribute('aria-invalid','true');password.focus();password.select();return}
  password.value='';admin=true;root.close();render();toast('Modo secretaria ativado.');$('new').focus();
 };
 password.focus();
};
$('turnosAgenda').addEventListener('click',e=>{const b=e.target.closest('[data-turno]');if(b){turnoAtivo=b.dataset.turno;$('calendar').scrollLeft=0;render()}});
$('calendar').addEventListener('click',e=>{const dayBtn=e.target.closest('[data-day]');if(dayBtn){date=dayBtn.dataset.day;view='day';render();$('day').focus();return}const btn=e.target.closest('[data-event]');if(btn){const entry=db.events.find(x=>x.id===btn.dataset.event);if(entry)showDetails(entry)}});
$('close').onclick=()=>root.close();$('find').onclick=search;$('new').onclick=()=>bookingForm();$('addRoom').onclick=()=>registry(true);$('addPerson').onclick=()=>registry(false);
$('day').onclick=()=>{view='day';render()};$('week').onclick=()=>{view='week';render()};$('month').onclick=()=>{view='month';render()};$('prev').onclick=()=>{date=view==='month'?shiftMonth(date,-1):add(date,view==='day'?-1:-7);render()};$('next').onclick=()=>{date=view==='month'?shiftMonth(date,1):add(date,view==='day'?1:7);render()};
$('demoDay').onclick=()=>{date=todayBrasilia();render()};$('date').onchange=e=>{if(e.target.value){date=e.target.value;render()}};$('roomFilter').onchange=render;$('typeFilter').innerHTML+=typeOptions();$('typeFilter').onchange=render;
$('legend').innerHTML=Object.entries(TYPES).map(([k,v])=>'<span class="'+k+'"><i aria-hidden="true"></i>'+v+'</span>').join('')+'<span>Repetição = mais de uma ocorrência</span>';
render();
