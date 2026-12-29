// Capitolo terzo, l'Altonevaio: il freddo che cammina.
export default [
  {
    id: 'passo', capitolo: 3, nome: 'Il passo', novita: 'Arieti, tamburini e la frana', dice: 'Sopra il sentiero i massi sono già in bilico. Manca solo una spinta.',
    strade: {
      a: [[4.5, -0.5], [2, 1.8], [2, 4.3], [6.8, 5.2], [7, 7.8], [3.8, 9], [4.5, 12.1]],
      b: [[9.5, 1.8], [7.1, 2.8], [6.8, 5.2], [7, 7.8], [3.8, 9], [4.5, 12.1]],
      c: [[-0.5, 7.3], [1.4, 7.6], [3.8, 9], [4.5, 12.1]],
    },
    cambia: { ondata: 5, apre: 'c', chiude: 'b', nome: 'Cede il costone', dice: 'Destra chiusa: ora passano da sinistra', prima: 'Il costone di destra sta per cedere: dall’ondata 5 chi veniva da lì passa da sinistra.' },
    raduno: [6.9, 6.6], leve: [{ tipo: 'frana', punto: [4.3, 4.8], pos: [4.4, 2.9] }],
    ondate: ['10f', '8s 2d', '1a 6f@b+2', '12m@b 2d 4s', '2t 2g 6s@c', '1a 8c 8f@c 2d', '2a 8m@c 2g 6s'],
    oro: 340, rendita: 107, imprevisti: ['gelata', 'imboscata', 'nebbia', 'carro', 'ombra', 'offesa', 'campione', 'carica'], consigli: [2, 4],
  },
  {
    id: 'lago', capitolo: 3, nome: 'Il lago gelato', novita: 'I Gelidi e il ghiaccio', dice: 'Il ghiaccio regge un cavallo. Un esercito, dipende da noi.',
    strade: {
      a: [[4.5, -0.5], [4.5, 2.6], [4.3, 6], [4.6, 8.8], [4.5, 12.1]],
      b: [[4.5, -0.5], [4.5, 2.6], [1.7, 4], [1.4, 7.6], [4.5, 9.8], [4.5, 12.1]],
      c: [[9.5, 3.2], [7.5, 4.4], [7.4, 7.8], [4.5, 9.8], [4.5, 12.1]],
    },
    rami: { a: 'sul ghiaccio', b: 'giro a sinistra' }, raduno: [4.5, 9.8], lago: [4.4, 6, 2], leve: [{ tipo: 'ghiaccio', punto: [4.35, 5.9], bivio: [4.5, 2.4], da: ['a'], verso: 'b', pos: [4.5, 4] }],
    ondate: ['8p', '6f@c 6s', '10p@c 4f', '1a 5p@b', '8m@c 2d 4s', '8c 8p@b 2g', '2t@c 1a@b 8p 3d@b', '1a@b 12p 2g@c 4s'],
    oro: 340, rendita: 107, imprevisti: ['gelata', 'nebbia', 'imboscata', 'carro', 'ombra', 'offesa', 'campione', 'carica'], consigli: [2, 4, 6],
  },
  {
    id: 'fuochi', capitolo: 3, nome: 'La notte dei fuochi', novita: 'Gli incendiari, al buio', dice: 'Accendete le torce. Alle torri ci pensano già gli incendiari.',
    strade: {
      a: [[1.4, -0.5], [1.6, 2.4], [4.5, 3.8], [7.3, 5], [7, 7.6], [4.5, 8.8], [4.5, 12.1]],
      b: [[7.6, -0.5], [7.4, 2.2], [4.5, 3.8], [1.7, 5.2], [2, 7.6], [4.5, 8.8], [4.5, 12.1]],
    },
    raduno: [4.5, 3.8], notturna: true, leve: [{ tipo: 'cancello', punto: [4.5, 3.8], da: ['b'], verso: 'a', pos: [4.5, 6.2] }, { tipo: 'frana', punto: [7.25, 6.3], pos: [5.7, 6.6] }],
    ondate: ['8p 6f@b', '3i 8f', '8p@b 6m 2d', '1a 3i@b 8f', '10s 3g@b', '10c 10p 3d@b', '1a 3i@b 2t 8m', '2a 3i@b 8p 2g'],
    oro: 350, rendita: 109, imprevisti: ['gelata', 'incendio', 'imboscata', 'disertori', 'ombra', 'offesa', 'campione', 'carica'], consigli: [2, 4, 6],
  },
  {
    id: 'porta', capitolo: 3, nome: 'L’ultima porta', novita: 'Il Re Muto', dice: 'Dietro di noi non c’è più niente da difendere. Quindi si resta.',
    strade: {
      a: [[4.5, -0.5], [4.5, 1.8], [1.9, 3.2], [1.9, 6], [4.5, 7.2], [7, 8.8], [4.5, 12.1]],
      b: [[9.5, 1.6], [7.3, 2.8], [7.2, 5.4], [4.5, 7.2], [7, 8.8], [4.5, 12.1]],
      c: [[-0.5, 8.6], [2.2, 9.4], [4.5, 12.1]],
    },
    raduno: [4.5, 7.2], notturna: true, breccia: 'c', leve: [{ tipo: 'ponte', punto: [6.3, 8.2], pos: [8.4, 7.2] }, { tipo: 'frana', punto: [5.2, 7.5], pos: [4.5, 5.4] }],
    ondate: ['8p 4f@b', '6s@b 2d 4f', '1a 6m@b', '9c 8p@b 1g', '3i 2t@b 6s', '2a@b 10p 3d', '1a 3t 10s@b 3g 6m', '1Z 6s@b+8 6p@b+10'],
    oro: 400, rendita: 122, imprevisti: ['gelata', 'incendio', 'nebbia', 'imboscata', 'ombra', 'offesa', 'campione', 'carica'], consigli: [2, 4, 6],
  },
]
