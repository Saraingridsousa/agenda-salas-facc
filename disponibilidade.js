'use strict';
const AgendaDisponibilidade = (() => {
 const abertura = '07:00', fechamento = '23:00';
 const hora = s => typeof s === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(s);
 function faixasLivres(reservas) {
  const ocupadas = reservas.filter(r => hora(r.start) && hora(r.end) && r.start < r.end && r.start < fechamento && r.end > abertura)
   .map(r => [r.start < abertura ? abertura : r.start, r.end > fechamento ? fechamento : r.end])
   .sort((a,b) => a[0].localeCompare(b[0]));
  const livres = [];
  let cursor = abertura;
  for (const [inicio,fim] of ocupadas) {
   if (inicio > cursor) livres.push({start:cursor,end:inicio});
   if (fim > cursor) cursor = fim;
  }
  if (cursor < fechamento) livres.push({start:cursor,end:fechamento});
  return livres;
 }
 return {abertura, fechamento, faixasLivres};
})();
if (typeof module !== 'undefined' && module.exports) module.exports = AgendaDisponibilidade;
