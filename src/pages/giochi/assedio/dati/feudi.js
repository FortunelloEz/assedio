// Il governo dei feudi. `consenso` va da 0 a 100: sopra SOGLIA il feudo è fedele, sotto OSTILE manda ribelli.
export const SOGLIA = 70, OSTILE = 35
export const fedele = f => f.consenso >= SOGLIA, ostile = f => f.consenso < OSTILE

// `feudo`: si fa in un feudo alla volta. Senza, vale per tutto il regno. `ondata`: quanto consenso muove a ogni ondata. `accende`: si può togliere.
export const OPERE = {
  pozzo: { parte: 'civile', feudo: true, nome: 'Pozzo', costo: 30, subito: 15, nota: '+15 consenso subito' },
  granaio: { parte: 'civile', feudo: true, nome: 'Granaio', costo: 45, subito: 4, ondata: 5, nota: '+4 subito, +5 a ondata' },
  ospedale: { parte: 'civile', feudo: true, nome: 'Ospedale', costo: 60, subito: 12, nota: '+12 consenso. Sulla sua strada le squadre guariscono e la peste dura metà' },
  sgravio: { parte: 'civile', feudo: true, nome: 'Meno tasse', costo: 0, accende: true, ondata: 6, rendita: -14, contro: 'esattore', nota: '+6 consenso e −14 monete a ondata' },
  esattore: { parte: 'governo', feudo: true, nome: 'Esattore', costo: 0, accende: true, ondata: -7, rendita: 22, contro: 'sgravio', nota: '+22 monete e −7 consenso a ondata' },
  spia: { parte: 'governo', feudo: true, nome: 'Spia', costo: 30, ripete: true, nota: 'Trova la base nel bosco: niente ribelli da qui per tre ondate' },
  giudici: { parte: 'governo', nome: 'Giudici', costo: 40, ripete: true, nota: 'Corruzione −30' },
  vedette: { parte: 'militare', nome: 'Torri di vedetta', costo: 70, k: { raggio: 1.07 }, nota: 'Tutte le torri vedono il 7% più lontano' },
  fabbri: { parte: 'militare', nome: 'Fabbri', costo: 90, k: { danno: 1.1 }, nota: 'Torri e tiratori: 10% di danno in più' },
  caserma: { parte: 'militare', nome: 'Addestramento', costo: 80, k: { 'vita.soldati': 1.2, 'danno.soldati': 1.2 }, nota: 'Squadre: 20% di vita e danno in più' },
  carriaggi: { parte: 'militare', nome: 'Carriaggi', costo: 60, k: { 'ritorno.soldati': 0.65, trappole: 0.7 }, nota: 'I caduti tornano prima, le trappole costano il 30% in meno' },
}
export const PARTI = { civile: 'Popolo', governo: 'Governo', militare: 'Esercito' }

/** Quanto entra dai feudi a ogni ondata, prima dei ladri. */
export const entrate = feudi => feudi.reduce((s, f) => s + (fedele(f) ? 8 : 0) + Object.keys(f.opere).reduce((q, k) => q + (OPERE[k].rendita ?? 0), 0), 0)
/** Dove andrà il consenso alla fine dell'ondata, se dalla sua strada non passa nessuno. */
export const tendenza = (f, corruzione) => Object.keys(f.opere).reduce((s, k) => s + (OPERE[k].ondata ?? 0), 0) + 1 - Math.round(corruzione / 14)
/** La parte di rendita che sparisce nelle tasche dei funzionari. */
export const furto = corruzione => Math.min(0.4, corruzione / 200)
