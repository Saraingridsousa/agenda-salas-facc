'use strict';
const PALETA = Object.freeze({
 azul: ['Azul', '#1763a6', '#e7f1fd'],
 verde: ['Verde', '#21704d', '#e6f6ed'],
 roxo: ['Roxo', '#7044a4', '#f1eafd'],
 ameixa: ['Ameixa', '#9b3769', '#faeaf3'],
 laranja: ['Laranja', '#9a4909', '#fff1e2'],
 turquesa: ['Turquesa', '#187273', '#e2f7f6']
});
const corValida = valor => Object.hasOwn(PALETA, valor) ? valor : '';
const corEvento = evento => corValida(evento.cor);
