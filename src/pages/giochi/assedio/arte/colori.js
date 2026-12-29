// Legno, pietra, ottone e due casate: Rovere (verde e oro) che difende, Malerba (nero e cremisi) che arriva.
export const C = {
  pietra: '#a39a8c', pietraS: '#776f64', pietraC: '#c4bbab', legno: '#7d5433', legnoS: '#523420', legnoC: '#a87a4c', paglia: '#cfa85a',
  ottone: '#d9a441', ferro: '#6d7680', ferroS: '#3d444c', tetto: '#8c3b2a', tettoS: '#5f2519', tettoV: '#2f5a4a',
  rovere: '#18855a', rovereS: '#1c5437', oro: '#f0be4a', panna: '#f0e4c8', pelle: '#d9a57c', cuoio: '#6b4429',
  nero: '#262329', neroC: '#3d3842', cremisi: '#c21d31', cremisiS: '#771320', osso: '#d8cdb8',
  ghiaccio: '#bfe6f2', ghiaccioS: '#6fb4d4', brina: '#eaf7fb', fuoco: '#ff8a2a', fuocoC: '#ffd36b', gelido: '#9cc3cf',
}
// Un capitolo, una luce: bosco al tramonto, porto a mezzogiorno, neve sotto la luna.
export const LUCI = {
  bosco: { fondo: '#1c1410', sole: '#ffd9a0', forza: 3.1, da: [-6, 9, 3.5], cielo: '#ffe6c4', terra: '#4a4a2c', aria: 1.05, tavolo: '#38241a', aria3: '#f2d894' },
  costa: { fondo: '#141a20', sole: '#fff1d6', forza: 3.2, da: [5, 11, 4.5], cielo: '#d4ecf5', terra: '#6b5c48', aria: 1.15, tavolo: '#33241c', aria3: '#dff3f5' },
  inverno: { fondo: '#10141c', sole: '#e6f0ff', forza: 2.6, da: [-5, 9, 5], cielo: '#c8def2', terra: '#5b6a80', aria: 1.15, tavolo: '#2c2220', aria3: '#ffffff' },
  feudi: { fondo: '#1a130e', sole: '#ffdcae', forza: 3.2, da: [5.5, 8.5, 4], cielo: '#ffeeda', terra: '#5a4a2e', aria: 1.1, tavolo: '#36231a', aria3: '#ffe0a0' },
  notte: { fondo: '#0a0d15', sole: '#9dbcff', forza: 1.9, da: [6, 9, 2.5], cielo: '#6d8fd0', terra: '#28304a', aria: 1.15, tavolo: '#2b1f1c', aria3: '#ffffff', buio: true },
}
export const luceDi = M => (M.notturna ? LUCI.notte : [null, LUCI.bosco, LUCI.costa, LUCI.inverno, LUCI.feudi][M.capitolo])
export const SUOLO = {
  1: { base: '#527d48', chiaro: '#80a55c', scuro: '#365737', strada: '#c59e70', stradaS: '#8a6a43', roccia: '#8d8474', fianco: '#6b4a2f' },
  2: { base: '#94904c', chiaro: '#b9ac66', scuro: '#6c7440', strada: '#d0bd98', stradaS: '#a18d6c', roccia: '#b3a88f', fianco: '#7a5c3e' },
  3: { base: '#d5e0e6', chiaro: '#f4f8fa', scuro: '#a3b6c4', strada: '#93938f', stradaS: '#6e7176', roccia: '#77818c', fianco: '#4b4f5a' },
  4: { base: '#7f8544', chiaro: '#b2a552', scuro: '#535f30', strada: '#cda983', stradaS: '#8c6746', roccia: '#978b78', fianco: '#6f4a2e' },
}
