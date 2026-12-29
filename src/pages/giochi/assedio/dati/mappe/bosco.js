// Capitolo primo, Valdirovo. Coordinate in caselle: 9 di larghezza, 13 di altezza, il castello in basso.
export default [
  {
    id: 'sentiero', capitolo: 1, nome: 'La strada vecchia', novita: 'Torri, squadre e il Comandante',
    dice: 'Una strada sola. Basterebbe tenerla.',
    strade: { a: [[2, -0.5], [2, 1.8], [6.3, 3], [7, 5.2], [2.6, 6.6], [2, 8.8], [5.6, 9.8], [4.5, 12.1]] },
    raduno: [2.6, 6.6], senza: ['specchio', 'mulino'],
    ondate: ['6f', '10f', '6f 5m+1', '12m 6f', '8f 5s 6m', '5s 8f 10m'],
    oro: 240, rendita: 81, imprevisti: ['carro', 'imboscata', 'campione', 'carica'], consigli: [2, 4],
  },
  {
    id: 'guado', capitolo: 1, nome: 'Il guado', novita: 'La chiusa e le testuggini', dice: 'Apri la chiusa per scatenare il fiume contro i nemici.',
    strade: { a: [[7, -0.5], [7, 1.8], [3, 2.8], [1.8, 5], [4.5, 6.6], [7.2, 8], [6.4, 10.2], [4.5, 12.1]] },
    raduno: [4.5, 6.6], fiume: [[-1, 7.6], [2.4, 7], [4.5, 6.5], [6.6, 6], [10, 6.4]],
    leve: [{ tipo: 'diga', punto: [4.5, 6.6], pos: [8.4, 5.4] }], senza: ['specchio', 'mulino'],
    ondate: ['8f', '6f 4s', '12m 4f', '1t 8f 3s 8m', '2t 6f 12m', '5s 8f 1t 12m'],
    oro: 250, rendita: 83, imprevisti: ['carro', 'imboscata', 'nebbia', 'campione', 'carica'], consigli: [2, 4],
  },
  {
    id: 'bivio', capitolo: 1, nome: 'Il bivio', novita: 'Un cancello e una catasta di tronchi', dice: 'Dividono le forze. Col cancello le rimetti insieme, sotto la catasta.',
    strade: {
      a: [[4.5, -0.5], [4.5, 2], [1.9, 3.8], [1.6, 7], [3.2, 9.6], [4.5, 12.1]],
      b: [[4.5, -0.5], [4.5, 2], [7.1, 3.8], [7.4, 7], [5.8, 9.6], [4.5, 12.1]],
    },
    rami: { a: 'ramo sinistro', b: 'ramo destro' }, raduno: [4.5, 1.6], leve: [{ tipo: 'cancello', punto: [4.5, 1.8], da: ['b'], verso: 'a', pos: [7.6, 1.6] }, { tipo: 'tronchi', punto: [1.65, 5.6], pos: [3.2, 5.8] }], senza: ['specchio', 'mulino'],
    ondate: ['6f 4f@b', '6m@b 4f', '6f 4s@b+1', '12m 6f@b+0', '1t@b 8f 8m', '14m@b 1t 6s+0', '6s 12m@b+0 1t 6f'],
    oro: 270, rendita: 86, imprevisti: ['imboscata', 'carro', 'disertori', 'nebbia', 'campione', 'carica'], consigli: [2, 4],
  },
  {
    id: 'cinghiale', capitolo: 1, nome: 'La radura del Cinghiale', novita: 'Il primo cavaliere di Malerba', dice: 'Viene di persona. Alza il ponte, aspetta che si ammassino, poi apri la chiusa.',
    strade: {
      a: [[1.2, -0.5], [1.5, 2.2], [4.2, 4], [6.9, 5.4], [6.7, 7.6], [2.8, 8.8], [4.5, 12.1]],
      b: [[9.5, 1.6], [7.2, 2], [4.2, 4], [6.9, 5.4], [6.7, 7.6], [2.8, 8.8], [4.5, 12.1]],
    },
    raduno: [5.2, 8.1], fiume: [[-1, 6.7], [2, 6.6], [4.6, 6.4], [6.9, 6.3], [10, 5.9]],
    leve: [{ tipo: 'ponte', punto: [6.75, 7.5], pos: [8.4, 8.4] }, { tipo: 'diga', punto: [6.95, 6.3], pos: [8.4, 4.7] }], senza: ['specchio', 'mulino'],
    ondate: ['8f 4f@b', '6s@b 6f', '12m 4f@b', '1A 8f@b+2', '2t 8s@b 6f', '1A 14m@b 6s 6f', '1X 5f@b+8'],
    oro: 280, rendita: 91, imprevisti: ['imboscata', 'incendio', 'carro', 'disertori', 'campione', 'carica'], consigli: [2, 4],
  },
]
