// Capitolo quarto, I feudi: mappe più grandi, tre o quattro strade, battaglie lunghe. Qui si governa oltre che combattere.
// `regno`: le difese concesse qui. `scadenza`: entro che ondata il Re vuole vedere abbastanza feudi fedeli. `patti`: le carte che escono per prime, in ordine.
const area = { x0: -1, x1: 10, y0: -2.6, y1: 13 }
export default [
  {
    id: 'contea', capitolo: 4, area, nome: 'La contea', novita: 'I feudi e le trappole', dice: 'Tre villaggi, tre strade. Ai villaggi non piacciamo.',
    strade: {
      a: [[0.6, -3.1], [0.8, 0.2], [3.2, 1.6], [2.6, 4.6], [0.9, 6.6], [2.4, 9.2], [4.5, 12.1]],
      b: [[8.4, -3.1], [8.2, 0], [5.8, 1.6], [6.4, 4.4], [8.1, 6.4], [6.6, 9.2], [4.5, 12.1]],
      c: [[10.5, 2.6], [9.4, 4.4], [8.1, 6.4], [6.6, 9.2], [4.5, 12.1]],
    },
    rami: { a: 'in alto a sinistra', b: 'in alto a destra', c: 'da destra' }, cambia: { ondata: 6, apre: 'c', nome: 'Il guado di destra', dice: 'Da adesso passano anche di lì', prima: 'Cercano un guado a destra: all’ondata 6 arrivano anche da lì.' },
    raduno: [2, 8.4], leve: [{ tipo: 'frana', punto: [7.45, 7.7], pos: [9.1, 8] }],
    feudi: [{ nome: 'Tre Mulini', strada: 'a', consenso: 40, pos: [-0.3, 3.4] }, { nome: 'Vallescura', strada: 'b', consenso: 26, pos: [4.5, -1.3] }, { nome: 'Pontelungo', strada: 'c', consenso: 32, pos: [9.3, 0.9] }],
    scadenza: { ondata: 7, servono: 2 }, regno: [], patti: ['corona', 'figlio'],
    ondate: ['10f', '6h 4f@b', '8m 3s@b', '2o 8f@b', '8h@b 6f', '3o@b 10m 5f@c', '12s 6h@c', '1d 8f 10s@b', '4o@c 10m 8h', '4o 2d@b 14s@b 8h@c'],
    oro: 430, rendita: 112, imprevisti: ['incendio', 'carro', 'offesa', 'carica', 'campione', 'imboscata'], consigli: [2, 4, 6, 8],
  },
  {
    id: 'boscaglia', capitolo: 4, area, nome: 'La boscaglia', novita: 'I briganti e l’accampamento', dice: 'Qui comanda chi conosce i sentieri. Per ora non siamo noi.',
    strade: {
      a: [[-1.5, 0.2], [1.4, 0], [4.5, 1.6], [7.5, 3.2], [7.2, 5.9], [4.5, 7.3], [4.5, 12.1]],
      b: [[10.5, 0.2], [7.6, 0], [4.5, 1.6], [1.5, 3.2], [1.8, 5.9], [4.5, 7.3], [4.5, 12.1]],
      c: [[-1.5, 8], [0.8, 8.3], [2.2, 10.2], [4.5, 12.1]],
      d: [[10.5, 8], [8.2, 8.3], [6.8, 10.2], [4.5, 12.1]],
    },
    rami: { a: 'in alto a sinistra', b: 'in alto a destra', c: 'dal sentiero a sinistra', d: 'dal sentiero a destra' }, cambia: { ondata: 6, apre: 'c', nome: 'Il sentiero nascosto', dice: 'Escono dal bosco a sinistra', prima: 'Si muove qualcosa nel bosco a sinistra: all’ondata 6 escono da lì.' },
    raduno: [4.5, 8.4], leve: [{ tipo: 'cancello', punto: [4.5, 1.6], da: ['a'], verso: 'b', pos: [4.5, 3.6] }],
    feudi: [{ nome: 'Castagneto', strada: 'a', consenso: 38, pos: [4.5, -1] }, { nome: 'Carbonaia', strada: 'c', consenso: 30, pos: [-0.2, 5.2] }, { nome: 'Fontefredda', strada: 'd', consenso: 44, pos: [9.2, 5.2] }],
    scadenza: { ondata: 7, servono: 2 }, regno: ['campo'], patti: ['briganti', 'capopopolo'],
    ondate: ['8f 4b@b', '8b', '5h@b 6m', '2o 6b@b', '1t@b 10f', '8b@c 6m@b 2i', '4o@b 8h 4b@c', '8z 8f@b 6b@d', '10b@c 8b@d 6s', '6o 2g@b 12m@b 8h@d'],
    oro: 440, rendita: 116, imprevisti: ['imboscata', 'nebbia', 'incendio', 'carro', 'disertori', 'offesa', 'carica'], consigli: [1, 3, 5, 8],
  },
  {
    id: 'lazzaretto', capitolo: 4, area, nome: 'Il lazzaretto', novita: 'La peste e gli spedalieri', dice: 'Prima dell’esercito arriva l’odore. Prima dell’odore, i ratti.',
    strade: {
      a: [[1, -3.1], [1.2, -0.4], [4, 0.6], [6.8, 1.6], [7.2, 4.2], [4.6, 5.4], [2, 6.8], [2.2, 9.4], [4.5, 12.1]],
      b: [[10.5, 1.4], [8.9, 2.8], [7.2, 4.2], [4.6, 5.4], [2, 6.8], [2.2, 9.4], [4.5, 12.1]],
      c: [[10.5, 6.6], [8.2, 7.2], [6.9, 9.4], [4.5, 12.1]],
    },
    rami: { a: 'dall’alto', b: 'da destra', c: 'dal basso a destra' }, cambia: { ondata: 6, apre: 'c', nome: 'La strada delle fosse', dice: 'Da adesso arrivano anche in basso a destra', prima: 'Hanno aperto la strada delle fosse: all’ondata 6 arrivano in basso a destra.' },
    raduno: [2.1, 8.6], leve: [{ tipo: 'botti', punto: [5.8, 4.9], pos: [6.5, 6.2] }],
    feudi: [{ nome: 'San Rocco', strada: 'a', consenso: 34, pos: [8.6, -1.2] }, { nome: 'Le Fosse', strada: 'c', consenso: 28, pos: [9.3, 9.6] }, { nome: 'Campopiano', strada: 'b', consenso: 45, pos: [0.4, 3.6] }],
    scadenza: { ondata: 8, servono: 2 }, regno: ['campo', 'spedalieri'], patti: ['ambasciata', 'corona'],
    ondate: ['14r', '8f 1u@b', '16r@b 4h', '2u 8h@b', '3o@b 1g 8f', '20r 2u@c', '10m 4o@b', '3u@b 10h 1g', '4c 8s@c 16r', '5o 3u@b 8m@c', '6o@b 3u 2g 22r@c 6h'],
    oro: 430, rendita: 118, imprevisti: ['nebbia', 'incendio', 'carro', 'disertori', 'offesa', 'carica', 'campione'], consigli: [2, 4, 6, 9],
  },
  {
    id: 'corona', capitolo: 4, area, nome: 'La strada del Re', novita: 'La cavalleria, i Velati, le guardie reali', dice: 'Se cade questa strada, il Re va in esilio. Ha già fatto i bauli.',
    strade: {
      a: [[0.4, -3.1], [0.6, -0.4], [2.6, 1], [1.2, 3.4], [1.6, 6.2], [4.5, 7.4], [4.5, 12.1]],
      b: [[8.6, -3.1], [8.4, -0.4], [6.4, 1], [7.8, 3.4], [7.4, 6.2], [4.5, 7.4], [4.5, 12.1]],
      c: [[-1.5, 8.4], [0.8, 8.8], [2.2, 10.5], [4.5, 12.1]],
      d: [[10.5, 8.4], [8.2, 8.8], [6.8, 10.5], [4.5, 12.1]],
    },
    rami: { a: 'in alto a sinistra', b: 'in alto a destra', c: 'dal basso a sinistra', d: 'dal basso a destra' }, cambia: { ondata: 6, apre: 'c', nome: 'Attacco sul fianco', dice: 'Da adesso arrivano anche in basso a sinistra', prima: 'Aggirano le colline: all’ondata 6 arrivano in basso a sinistra.' },
    raduno: [4.5, 8.4], leve: [{ tipo: 'ponte', punto: [4.5, 8.6], pos: [6, 8.7] }],
    feudi: [{ nome: 'Regalmonte', strada: 'a', consenso: 40, pos: [4.5, -1] }, { nome: 'Velo Santo', strada: 'c', consenso: 26, pos: [-0.3, 5.8] }, { nome: 'Cavalcasole', strada: 'd', consenso: 36, pos: [9.3, 5.8] }],
    scadenza: { ondata: 8, servono: 2 }, regno: ['campo', 'spedalieri', 'reali'], patti: ['predicatore', 'briganti', 'figlio'],
    ondate: ['8f 4h@b', '2v 4f@b', '6h 2v@b', '2o 8r@b 1u', '7l', '4v@b 8f@c', '3o 7l@b 6c', '2a@b 10h@d', '8v 2u@b', '12l@c 5o@b', '8v@d 6o 8h@b', '1D 6v@b+6 5o@c+6 10l@d+8'],
    oro: 470, rendita: 122, imprevisti: ['incendio', 'nebbia', 'carro', 'offesa', 'carica', 'campione', 'ombra'], consigli: [2, 4, 6, 8, 10],
  },
]
