'use strict';
const assert = require('node:assert/strict');
const test = require('node:test');
const {buscar, opcoes} = require('../responsaveis.js');

test('encontra docentes sem acento, em maiúsculas e pelo sobrenome', () => {
 const nomes = opcoes([]);
 assert.deepEqual(buscar(nomes, 'JOAO   nascimento'), ['João Paulo Nascimento da Silva']);
 assert.deepEqual(buscar(nomes, 'soares fabricio'), ['Fabrício Pereira Soares']);
});

test('preserva responsáveis locais e de reservas antigas sem duplicar a lista', () => {
 const nomes = opcoes(['Responsável local', 'Joao Paulo Nascimento da Silva'], 'Docente antigo');
 assert.deepEqual(buscar(nomes, 'local'), ['Responsável local']);
 assert.deepEqual(buscar(nomes, 'antigo'), ['Docente antigo']);
 assert.deepEqual(buscar(nomes, 'João Paulo'), ['João Paulo Nascimento da Silva']);
});

test('trata busca vazia e busca sem correspondência', () => {
 const nomes = opcoes([]);
 assert.deepEqual(buscar(nomes, '  '), nomes);
 assert.deepEqual(buscar(nomes, 'nome inexistente'), []);
});
