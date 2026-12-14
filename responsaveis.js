'use strict';

const ReservaResponsaveis = (() => {
 const docentes = Object.freeze([
  'Alessandro Carlos da Silva Junior', 'Camila Braga Soares Pinto',
  'Cristina Sayuri Cortes Ouchi Dusi', 'Danilo de Oliveira Sampaio',
  'Fabrício Pereira Soares', 'Janayna Katyuscia Freire de Souza Ferreira',
  'João Paulo Nascimento da Silva', 'Lilian Alfaia Monteiro',
  'Luciana de Lima Dusi Campos', 'Mariana Camilla Coelho Silva Castro',
  'Tatiana Dornelas de Oliveira Mendes', 'Thiago Gomes de Almeida',
  'Victor Cláudio Paradela Ferreira'
 ]);
 const normalizar = valor => String(valor || '').normalize('NFD').replace(/\p{M}/gu, '').trim().replace(/\s+/g, ' ').toLocaleLowerCase('pt-BR');
 function opcoes(cadastrados, atual) {
  const nomes = new Map();
  for (const nome of [...docentes, ...cadastrados, atual]) {
   const chave = normalizar(nome);
   if (chave && !nomes.has(chave)) nomes.set(chave, nome);
  }
  return Array.from(nomes.values()).sort((a, b) => a.localeCompare(b, 'pt-BR'));
 }
 function buscar(nomes, busca) {
  const termos = normalizar(busca).split(' ').filter(Boolean);
  return nomes.filter(nome => termos.every(termo => normalizar(nome).includes(termo)));
 }
 const campo = '<div class="wide responsavel-campo"><label for="reservaResponsavel">Professor ou responsável</label>'+
  '<input id="reservaResponsavel" name="person" type="text" required autocomplete="off" spellcheck="false" placeholder="Digite um nome para buscar" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="reservaResponsavelOpcoes">'+
  '<ul id="reservaResponsavelOpcoes" class="responsavel-opcoes" role="listbox" aria-label="Professores e responsáveis" hidden></ul>'+
  '<p class="responsavel-vazio" role="status" hidden>Nenhum nome encontrado.</p></div>';
 function ligar(form, cadastrados, atual) {
  const input = form.elements.person, lista = form.querySelector('[role=listbox]'), vazio = form.querySelector('.responsavel-vazio');
  const nomes = opcoes(cadastrados, atual);
  let resultados = [], ativo = -1;
  input.value = atual || '';
  const resolver = () => nomes.find(nome => normalizar(nome) === normalizar(input.value));
  const validar = () => {
   const nome = resolver();
   input.setCustomValidity(!input.value || nome ? '' : 'Escolha um professor ou responsável da lista.');
   return nome;
  };
  function fechar() {
   lista.hidden = vazio.hidden = true;
   input.setAttribute('aria-expanded', 'false');
   input.removeAttribute('aria-activedescendant');
   ativo = -1;
  }
  function abrir(busca = input.value) {
   resultados = buscar(nomes, busca);
   const itens = resultados.map((nome, i) => {
    const li = document.createElement('li');
    li.id = 'reservaResponsavelOpcao-' + i;
    li.role = 'option';
    li.dataset.indice = String(i);
    li.setAttribute('aria-selected', 'false');
    li.textContent = nome;
    return li;
   });
   lista.replaceChildren(...itens);
   ativo = -1;
   input.removeAttribute('aria-activedescendant');
   lista.hidden = itens.length === 0;
   vazio.hidden = !lista.hidden;
   input.setAttribute('aria-expanded', String(!lista.hidden));
  }
  function marcar(indice) {
   if (!resultados.length) return;
   if (ativo >= 0) lista.children[ativo].setAttribute('aria-selected', 'false');
   ativo = (indice + resultados.length) % resultados.length;
   const item = lista.children[ativo];
   item.setAttribute('aria-selected', 'true');
   input.setAttribute('aria-activedescendant', item.id);
   item.scrollIntoView({block:'nearest'});
  }
  function selecionar(indice) {
   if (resultados[indice] === undefined) return;
   input.value = resultados[indice];
   validar();
   fechar();
  }
  input.addEventListener('focus', () => abrir(resolver() ? '' : input.value));
  input.addEventListener('click', () => { if (lista.hidden && vazio.hidden) abrir(resolver() ? '' : input.value); });
  input.addEventListener('input', () => { validar(); abrir(); });
  input.addEventListener('blur', () => {
   const nome = validar();
   if (nome) input.value = nome;
   fechar();
  });
  input.addEventListener('keydown', event => {
   if (event.isComposing) return;
   if (event.key === 'Escape' && (!lista.hidden || !vazio.hidden)) {
    event.preventDefault(); event.stopPropagation(); fechar();
   } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault();
    if (lista.hidden) abrir(resolver() ? '' : input.value);
    marcar(ativo === -1 ? (event.key === 'ArrowDown' ? 0 : resultados.length - 1) : ativo + (event.key === 'ArrowDown' ? 1 : -1));
   } else if (event.key === 'Enter' && !lista.hidden && ativo >= 0) {
    event.preventDefault(); selecionar(ativo);
   }
  });
  lista.addEventListener('mousedown', event => { if (event.target.closest('[data-indice]')) event.preventDefault(); });
  lista.addEventListener('click', event => {
   const opcao = event.target.closest('[data-indice]');
   if (opcao) selecionar(Number(opcao.dataset.indice));
  });
  return validar;
 }
 return {buscar, opcoes, campo, ligar};
})();
if (typeof module !== 'undefined' && module.exports) module.exports = ReservaResponsaveis;
