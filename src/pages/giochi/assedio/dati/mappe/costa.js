// Capitolo secondo, Portosale: la città sul mare.
export default [
  {
    id: 'moli', capitolo: 2, nome: 'I moli', novita: 'Gli stormi', dice: 'Hanno aperto le gabbie. Dal porto si vede il cielo muoversi.',
    strade: { a: [[9.5, 1.4], [6, 1.7], [2.2, 2.5], [2.1, 5], [6.6, 5.8], [6.9, 8.4], [3, 9.2], [4.5, 12.1]], b: [[9.5, 8.2], [6.9, 8.5], [3, 9.2], [4.5, 12.1]] },
    rami: { a: 'dai moli', b: 'dalla nave' }, cambia: { ondata: 5, apre: 'b', nome: 'Attracca una nave', dice: 'Da adesso sbarcano anche a metà mappa', prima: 'Una nave punta sul molo a destra: all’ondata 5 sbarcano da lì.' },
    raduno: [2.1, 4], mare: 'destra', leve: [{ tipo: 'ponte', punto: [4.4, 5.5], pos: [8.3, 4.2] }, { tipo: 'botti', punto: [3.1, 5.25], pos: [3.6, 3.7] }], senza: ['mulino'],
    ondate: ['12f', '3c 8f', '16m 4s', '4c 14m', '2t 12f 4f@b', '16m 5c 8s@b', '1t 10f 4c 14m@b'],
    oro: 300, rendita: 96, imprevisti: ['nebbia', 'incendio', 'carro', 'imboscata', 'offesa', 'carica', 'campione'], consigli: [2, 4],
  },
  {
    id: 'mercato', capitolo: 2, nome: 'Il mercato', novita: 'Il mulino e i cerusici', dice: 'Si combatte fra i banchi. Qualcuno vende ancora.',
    strade: {
      a: [[1.4, -0.5], [1.7, 2], [4.5, 3.9], [1.9, 6.2], [2.2, 9.2], [4.5, 12.1]],
      b: [[9.5, 1.8], [7.3, 2.2], [4.5, 3.9], [7.2, 6.2], [6.8, 9.2], [4.5, 12.1]],
    },
    raduno: [4.5, 3.9], leve: [{ tipo: 'cancello', punto: [4.5, 3.9], da: ['a'], verso: 'b', pos: [4.5, 6.1] }, { tipo: 'botti', punto: [7.1, 7.2], pos: [5.6, 7.4] }],
    ondate: ['8f 6f@b', '4s@b 12m', '2g 12f 3c@b', '2t@b 14m', '16m@b 2g 8s', '2t 5c 16f@b', '8s 2t@b 2g 16m'],
    oro: 310, rendita: 96, imprevisti: ['incendio', 'carro', 'imboscata', 'disertori', 'offesa', 'carica', 'campione'], consigli: [2, 4],
  },
  {
    id: 'cisterne', capitolo: 2, nome: 'Le cisterne', novita: 'Gli zappatori', dice: 'Si sente scavare. Il guardiano dice che sono i topi.',
    strade: {
      a: [[4.5, -0.5], [4.5, 1.4], [7.3, 2.8], [6.7, 5.2], [2.4, 5.9], [1.8, 8.4], [4.9, 9.6], [4.5, 12.1]],
      b: [[-0.5, 2.8], [1.8, 3.2], [2.4, 5.9], [1.8, 8.4], [4.9, 9.6], [4.5, 12.1]],
    },
    raduno: [2.1, 7.2], fiume: [[-1, 7.4], [1.9, 7.4], [5, 7.6], [10, 7]], leve: [{ tipo: 'diga', punto: [1.9, 7.4], pos: [5, 7.5] }],
    ondate: ['8f 4m@b', '6z 4f', '2t 6s@b 4c', '8z 10m@b', '3t 2g@b 6f', '8c 2t 6s@b 8m', '1t 8z 12m@b 2g 4c'],
    oro: 320, rendita: 99, imprevisti: ['imboscata', 'nebbia', 'incendio', 'carro', 'offesa', 'carica', 'campione'], consigli: [2, 4],
  },
  {
    id: 'rada', capitolo: 2, nome: 'La rada', novita: 'La Viverna', dice: 'I pescatori non escono da tre giorni. Neanche i pesci.',
    strade: {
      a: [[-0.5, 1.4], [3.2, 1.5], [6.9, 3], [6.8, 5.6], [3.2, 6.8], [2, 9], [4.5, 12.1]],
      b: [[9.5, 8], [6.9, 8.8], [4.5, 12.1]],
    },
    raduno: [6.8, 5], mare: 'destra', leve: [{ tipo: 'balista', punto: [4.5, 9.4], pos: [4.6, 9] }],
    ondate: ['10f', '4c 6f', '4s@b 14m', '3t 3c 8f@b', '3i 8s 8m@b', '6z 2g 3t@b 4f', '3t 4c 3i 10m', '1Y 6s@b+6 8m@b+8 2t@b 4c+6'],
    oro: 330, rendita: 104, imprevisti: ['incendio', 'nebbia', 'carro', 'disertori', 'offesa', 'carica', 'campione'], consigli: [2, 4, 6],
  },
]
