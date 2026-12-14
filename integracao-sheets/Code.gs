const CABECALHOS_DEVOLUCAO = ['ID da devolução','Sala e bloco','Categoria','Responsável ou projeto','Retirada por','Retirada em','Devolução em'];

function doGet() {
  configuracaoPrivada_();
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('Agenda de Salas da FACC | Teste privado')
    .addMetaTag('viewport','width=device-width, initial-scale=1');
}

function registrarDevolucao(payload) {
  const config = configuracaoPrivada_();
  const dados = validarDevolucao_(payload);
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const aba = SpreadsheetApp.openById(config.planilha).getSheetByName('Devoluções');
    const cabecalhos=aba?aba.getRange(1,1,1,CABECALHOS_DEVOLUCAO.length).getValues()[0]:[];
    if (!aba || CABECALHOS_DEVOLUCAO.some((nome,i)=>cabecalhos[i]!==nome))
      throw new Error('A aba de devoluções não está configurada.');
    const ultima = aba.getLastRow();
    if (ultima > 1 && aba.getRange(2,1,ultima-1,1).createTextFinder(dados.id).matchEntireCell(true).findNext())
      return {gravada:true, duplicada:true};
    aba.appendRow([dados.id,celulaLiteral_(dados.sala),dados.categoria,celulaLiteral_(dados.responsavel),celulaLiteral_(dados.retiradoPor),dados.retiradoEm,new Date()]);
    SpreadsheetApp.flush();
    return {gravada:true, duplicada:false};
  } finally {
    if(lock.hasLock())lock.releaseLock();
  }
}

function configuracaoPrivada_() {
  const props=PropertiesService.getScriptProperties();
  const permitido=String(props.getProperty('EMAIL_AUTORIZADO')||'').trim().toLowerCase();
  const solicitante=String(Session.getActiveUser().getEmail()||'').trim().toLowerCase();
  const planilha=String(props.getProperty('PLANILHA_ID')||'').trim();
  if(!permitido||solicitante!==permitido||!/^[a-zA-Z0-9_-]{20,}$/.test(planilha))
    throw new Error('Acesso indisponível. Use a conta autorizada no teste privado.');
  return {planilha};
}

function validarDevolucao_(p) {
  if(!p||typeof p.id!=='string'||!/^\d{10,17}-[a-z0-9]{1,15}$/.test(p.id))throw new Error('ID de retirada inválido.');
  if(!['person','project'].includes(p.categoria))throw new Error('Categoria inválida.');
  const texto=(valor,max)=>{if(typeof valor!=='string'||!valor.trim()||valor.length>max)throw new Error('Registro inválido.');return valor.trim();};
  const retiradoEm=new Date(p.retiradoEm);
  if(typeof p.retiradoEm!=='string'||!Number.isFinite(retiradoEm.getTime())||retiradoEm.getTime()>Date.now()+300000)
    throw new Error('Data de retirada inválida.');
  return {id:p.id,sala:texto(p.sala,120),categoria:p.categoria==='project'?'Projeto':'Responsável',
      responsavel:texto(p.responsavel,70),retiradoPor:texto(p.retiradoPor,70),retiradoEm};
}

function celulaLiteral_(valor) {
  return /^[=+@-]/.test(valor)?"'"+valor:valor;
}
