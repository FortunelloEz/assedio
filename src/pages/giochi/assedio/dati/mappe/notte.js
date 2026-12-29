const IMPREVISTI = ['gelata', 'incendio', 'nebbia', 'imboscata', 'carro', 'ombra', 'offesa', 'campione', 'carica']
export default [{
  id: 'notte', capitolo: 3, notte: true, notturna: true, nome: 'Senza alba', luogo: 'Il valico', novita: 'Nessuna fine', dice: 'Non si vince. Si vede fin dove si arriva.',
  strade: {
    a: [[1.6, -0.5], [1.7, 2.6], [4.5, 4.4], [7.2, 6], [6.5, 9], [4.5, 12.1]],
    b: [[7.4, -0.5], [7.3, 2.6], [4.5, 4.4], [1.8, 6], [2.5, 9], [4.5, 12.1]],
  },
  raduno: [4.5, 4.4], leve: [{ tipo: 'cancello', punto: [4.5, 4.4], da: ['b'], verso: 'a', pos: [4.5, 6.6] }, { tipo: 'frana', punto: [6.95, 7.4], pos: [5.4, 7.6] }],
  ondate: [], oro: 370, rendita: 101, imprevisti: IMPREVISTI, k: 1,
}, {
  id: 'notte2', capitolo: 2, notte: true, notturna: true, nome: 'Senza alba, al porto', luogo: 'Il porto', novita: 'Nessuna fine', dice: 'Non si vince. Si vede fin dove si arriva.',
  strade: {
    a: [[1.6, -0.5], [1.9, 2.2], [5.6, 3.2], [6.5, 5.2], [3.2, 6.7], [2.1, 9], [4.5, 12.1]],
    b: [[9.5, 8], [6.9, 8.8], [4.5, 12.1]],
  },
  raduno: [3.2, 6.7], mare: 'destra', leve: [{ tipo: 'ponte', punto: [2.5, 7.6], pos: [0.7, 7.4] }, { tipo: 'balista', punto: [3.2, 10.5], pos: [4.6, 9] }],
  ondate: [], oro: 370, rendita: 101, imprevisti: IMPREVISTI, k: 1,
}]
