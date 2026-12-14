'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {turno,inclui,posicao,marcadores}=require('../turnos.js');
test('divide 07h a 23h sem sobreposição nas fronteiras',()=>{
 assert.equal(inclui({start:'11:00',end:'12:00'},turno('tarde')),false);
 assert.equal(inclui({start:'12:00',end:'13:00'},turno('manha')),false);
 assert.equal(inclui({start:'17:30',end:'18:30'},turno('tarde')),true);
 assert.equal(inclui({start:'17:30',end:'18:30'},turno('noite')),true);
});
test('recorta a posição do card à parte visível do turno',()=>{
 assert.deepEqual(posicao({start:'17:00',end:'19:00'},turno('noite')),{left:0,width:20});
 assert.equal(posicao({start:'17:00',end:'18:00'},turno('noite')),null);
});
test('acerta a primeira e última marca de cada grade',()=>{
 assert.deepEqual(marcadores(turno('manha')),['07:00','08:00','09:00','10:00','11:00']);
 assert.equal(marcadores(turno('todos')).at(-1),'21:00');
});
