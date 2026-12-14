'use strict';
const TurnosAgenda = (() => {
 const turnos=Object.freeze({
  todos:Object.freeze({label:'Dia inteiro',start:'07:00',end:'23:00'}),
  manha:Object.freeze({label:'Manhã',start:'07:00',end:'12:00'}),
  tarde:Object.freeze({label:'Tarde',start:'12:00',end:'18:00'}),
  noite:Object.freeze({label:'Noite',start:'18:00',end:'23:00'})
 });
 const turno = id => Object.hasOwn(turnos,id) ? turnos[id] : turnos.todos;
 const inclui = (reserva, faixa) => reserva.start<faixa.end && reserva.end>faixa.start;
 const minutos = hora => Number(hora.slice(0,2))*60+Number(hora.slice(3,5));
 function posicao(reserva,faixa){
  if(!inclui(reserva,faixa))return null;
  const min=minutos(faixa.start), max=minutos(faixa.end), dur=max-min;
  const inicio=Math.max(min,minutos(reserva.start)), fim=Math.min(max,minutos(reserva.end));
  return {left:(inicio-min)/dur*100,width:(fim-inicio)/dur*100};
 }
 function marcadores(faixa){
  const inicio=minutos(faixa.start), fim=minutos(faixa.end), passo=fim-inicio>360?120:60;
  return Array.from({length:Math.ceil((fim-inicio)/passo)},(_,i)=>String((inicio+i*passo)/60).padStart(2,'0')+':00');
 }
 return {turno,inclui,posicao,marcadores};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=TurnosAgenda;
