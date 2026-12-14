'use strict';
function renderKeys(){
 const active=(db.keyLoans||[]).filter(x=>!x.returnedAt);
 $('keyPanel').hidden=!admin;
 $('lendKey').disabled=active.length>=db.rooms.length;
 $('keyCount').textContent=active.length+' em uso';
 const displayTime=s=>new Date(s).toLocaleString('pt-BR',{timeZone:'America/Sao_Paulo',dateStyle:'short',timeStyle:'short'});
 function row(x){
  const project=x.kind==='project', who=project?'Projeto: '+x.holder:'Professor ou responsável: '+x.holder;
  return '<article class="key-entry"><div><strong>'+esc(roomName(x.room))+'</strong><span>'+esc(who)+'</span>'+(project?'<small>Retirada por '+esc(x.person)+'</small>':'')+'</div><div><small>Retirada: '+displayTime(x.takenAt) +'</small></div>'+'<button type="button" class="outline" data-return-key="'+esc(x.id)+'">Registrar devolução</button>'+'</article>';
 }
 $('activeKeys').innerHTML=active.length?active.map(row).join(''):'<p class="key-empty">Nenhuma chave emprestada nesta prévia.</p>';
 $('keyStorage').textContent=typeof window.registrarDevolucaoPrivada==='function'?'As devoluções são registradas na planilha privada de teste.':'Na demonstração aberta, as devoluções não são enviadas ao Google Sheets.';
}
function loanForm(){
 if(!admin)return;
 db.keyLoans||=[]; db.projects||=['Ciclo de Oficinas FACC','Projeto de Extensão Horizonte'];
 const available=db.rooms.filter(r=>!db.keyLoans.some(x=>x.room===r.id&&!x.returnedAt));
 if(!available.length){toast('Todas as chaves já estão retiradas.');return}
 open('Registrar retirada de chave','<form id="loanForm"><div class="formgrid"><label>Sala<select name="room">'+available.map(r=>'<option value="'+esc(r.id)+'">'+esc(r.name)+'</option>').join('')+'</select></label><label>Quem vai usar a chave?<select name="kind"><option value="person">Professor ou responsável</option><option value="project">Projeto</option></select></label><label class="wide" id="loanHolderLabel">Professor ou responsável<select required name="holder"></select></label><label class="wide" id="loanCollector" hidden>Pessoa que retirou a chave<input name="collector" maxlength="65" placeholder="Nome da pessoa"></label></div>'+finish+'<div class="dialog-actions"><button class="primary">Salvar retirada</button></div></form>','SECRETARIA · CONTROLE DE CHAVES');
 const form=$('loanForm');
 const refresh=()=>{const project=form.elements.kind.value==='project',label=$('loanHolderLabel');label.firstChild.nodeValue=project?'Projeto':'Professor ou responsável';form.elements.holder.innerHTML='<option value="">'+(project?'Selecionar projeto':'Selecionar responsável')+'</option>'+(project?db.projects:db.people).map(n=>'<option value="'+esc(n)+'">'+esc(n)+'</option>').join('');$('loanCollector').hidden=!project;form.elements.collector.required=project};
 refresh();form.elements.kind.onchange=refresh;
 form.onsubmit=ev=>{ev.preventDefault();if(!admin)return;const f=new FormData(form),kind=f.get('kind'),room=f.get('room'),holder=f.get('holder'),person=kind==='project'?f.get('collector').trim():holder;
  if(!person||!holder)return setError('Selecione quem vai usar a chave e informe quem retirou.');
  if(db.keyLoans.some(x=>x.room===room&&!x.returnedAt))return setError('A chave dessa sala já foi retirada. Registre a devolução antes de emprestar novamente.');
  db.keyLoans.push({id:id(),room,kind,holder,person,takenAt:new Date().toISOString(),returnedAt:null});root.close();save('Retirada registrada: '+roomName(room)+'.');
 };
}
function returnKey(k){
 if(!admin)return;
 const x=(db.keyLoans||[]).find(v=>v.id===k&&!v.returnedAt);
 if(!x)return;
 open('Registrar devolução','<p>Confirmar a devolução da chave de <strong>'+esc(roomName(x.room))+'</strong>, retirada para <strong>'+esc(x.holder)+'</strong>?</p>'+finish+'<div class="dialog-actions"><button type="button" class="primary" id="confirmReturn">Confirmar devolução</button></div>','SECRETARIA · CONTROLE DE CHAVES');
 const botao=$('confirmReturn');
 botao.onclick=async()=>{
  if(!admin||x.returnedAt||botao.disabled)return;
  const registrar=window.registrarDevolucaoPrivada, conectado=typeof registrar==='function';
  botao.disabled=true;
  if(conectado)botao.textContent='Registrando…';
  try{
   if(conectado)await registrar({id:x.id,sala:roomName(x.room),categoria:x.kind,responsavel:x.holder,retiradoPor:x.person,retiradoEm:x.takenAt});
   x.returnedAt=new Date().toISOString();
   if(botao.isConnected)root.close();
   save(conectado?'Devolução registrada na planilha.':'Devolução registrada somente na demonstração.',false);
  }catch(e){
   const mensagem='Não consegui registrar no Google Sheets. A chave ainda consta como retirada. Tente novamente.';
   if(botao.isConnected){setError(mensagem);botao.disabled=false;botao.textContent='Confirmar devolução';}
   else toast(mensagem);
  }
 };
}
function projectForm(){
 if(!admin)return;
 db.projects||=['Ciclo de Oficinas FACC','Projeto de Extensão Horizonte'];
 open('Cadastrar projeto','<form id="projectForm"><div class="formgrid"><label class="wide">Nome do projeto<input required name="name" maxlength="70" placeholder="Ex.: Projeto de extensão"></label></div>'+finish+'<div class="dialog-actions"><button class="primary">Salvar projeto</button></div></form>','SECRETARIA · CONTROLE DE CHAVES');
 $('projectForm').onsubmit=e=>{e.preventDefault();if(!admin)return;const name=new FormData(e.target).get('name').trim();if(!name)return setError('Informe o nome do projeto.');if(db.projects.some(x=>x.localeCompare(name,'pt-BR',{sensitivity:'base'})===0))return setError('Já existe um projeto com esse nome.');db.projects.push(name);root.close();save('Projeto cadastrado.');};
}
$('lendKey').onclick=loanForm;$('addProject').onclick=projectForm;
$('activeKeys').addEventListener('click',e=>{const b=e.target.closest('[data-return-key]');if(b)returnKey(b.dataset.returnKey)});
renderKeys();
