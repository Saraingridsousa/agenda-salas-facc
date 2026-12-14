'use strict';
const assert=require('node:assert/strict'), test=require('node:test');
const {faixasLivres}=require('../disponibilidade.js');
const r=(start,end)=>({start,end});
test('mostra todo o expediente quando não há reservas',()=>assert.deepEqual(faixasLivres([]),[r('07:00','23:00')]));
test('une reservas contíguas e sobrepostas, sem criar lacunas falsas',()=>assert.deepEqual(faixasLivres([r('16:00','18:00'),r('09:00','10:30'),r('10:30','12:00'),r('09:30','11:00')]),[r('07:00','09:00'),r('12:00','16:00'),r('18:00','23:00')]));
test('não mostra horários quando a sala está ocupada durante todo o expediente',()=>assert.deepEqual(faixasLivres([r('07:00','23:00')]),[]));
test('limita os resultados ao funcionamento e ignora registros inválidos',()=>assert.deepEqual(faixasLivres([r('06:00','08:00'),r('22:00','23:30'),r('12:30','12:00'),r('x','14:00')]),[r('08:00','22:00')]));
