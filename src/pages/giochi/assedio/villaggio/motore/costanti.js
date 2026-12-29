// Costanti di Assedio · Villaggio vivo: risorse, edifici, torri, casate, eventi, missioni e geografia.

export const LARG = 9
export const LUNG = 26
export const DT = 1 / 30
export const PORTA_POS = [4.5, 11.8]
export const CASTELLO_POS = [4.5, 23.8]
export const SAGRATO_POS = [4.5, 22.3]

export const RISORSE = ['pane', 'legno', 'pietra', 'armi', 'oro']
export const NOME_RIS = {
  pane: 'Pane',
  legno: 'Legno',
  pietra: 'Pietra',
  armi: 'Armi',
  oro: 'Oro',
}

export const CASATE = [
  {
    id: 'rovere',
    nome: 'Rovere',
    colore: '#1f7a4c',
    scuro: '#144c30',
    accento: '#e8c166',
    truppa: 'Guardaboschi',
    stile: 'Imboscate e tenuta',
    sintesi: 'Bosco ricco, arcieri meno cari, difesa solida. Più lenta col ferro.',
    bonus: { legno: 1.25, costoTorri: 0.9, dannoArco: 1.18, armi: 0.85, velSped: 0.95 },
    nemicoNome: 'Casa Rovere',
  },
  {
    id: 'malerba',
    nome: 'Malerba',
    colore: '#9e2130',
    scuro: '#5e131d',
    accento: '#f0b89e',
    truppa: 'Cavalieri neri',
    stile: 'Rapina e velocità',
    sintesi: 'Soldati veloci e bottino +40%. Campi meno generosi e mura care.',
    bonus: { pane: 0.88, bottino: 1.4, velSoldati: 1.22, velSped: 1.25, costoMura: 1.2 },
    nemicoNome: 'Casa Malerba',
  },
  {
    id: 'salina',
    nome: 'Salina',
    colore: '#22658f',
    scuro: '#163f5b',
    accento: '#bfe5ff',
    truppa: 'Balestrieri',
    stile: 'Oro, mercato e spie',
    sintesi: 'Scambi convenienti, spie più efficaci, oro extra. Meno legno iniziale.',
    bonus: { oro: 1.35, scambio: 0.12, spie: 0.14, legno: 0.9, armi: 1 },
    nemicoNome: 'Casa Salina',
  },
  {
    id: 'fornace',
    nome: 'Fornace',
    colore: '#a45424',
    scuro: '#633114',
    accento: '#f5be7d',
    truppa: 'Mastri d’assedio',
    stile: 'Ferro, torri e assedio',
    sintesi: 'Pietra e armi più rapide, danni d’assedio forti. Crescita lenta.',
    bonus: { pietra: 1.25, armi: 1.25, costoTorri: 0.88, assedio: 1.28, velOmini: 0.9 },
    nemicoNome: 'Casa Fornace',
  },
]

export const casataDi = (id) => CASATE.find((c) => c.id === id) ?? CASATE[0]

// Edifici costruibili nei 12 lotti organici del villaggio.
export const EDIFICI = {
  campo: {
    id: 'campo',
    nome: 'Campo di grano',
    corto: 'Campo',
    costo: { legno: 12 },
    tempo: 6,
    hp: 90,
    maxAddetti: 2,
    zonaBonus: 'campo',
    descr: 'Produce grano consegnato al Castello o al Mulino.',
  },
  mulino: {
    id: 'mulino',
    nome: 'Mulino',
    corto: 'Mulino',
    costo: { legno: 24, pietra: 8 },
    tempo: 10,
    hp: 110,
    maxAddetti: 1,
    zonaBonus: 'campo',
    descr: 'Trasforma grano in pane e macina automaticamente.',
  },
  taglialegna: {
    id: 'taglialegna',
    nome: 'Taglialegna',
    corto: 'Bosco',
    costo: { legno: 10 },
    tempo: 6,
    hp: 90,
    maxAddetti: 2,
    zonaBonus: 'bosco',
    descr: 'Taglia e consegna legname.',
  },
  casa: {
    id: 'casa',
    nome: 'Capanna',
    corto: 'Casa',
    costo: { legno: 18 },
    tempo: 7,
    hp: 85,
    maxAddetti: 0,
    letti: 3,
    descr: 'Aggiunge +3 posti letto per nuovi abitanti.',
  },
  cava: {
    id: 'cava',
    nome: 'Cava di pietra',
    corto: 'Cava',
    costo: { legno: 20 },
    tempo: 9,
    hp: 120,
    maxAddetti: 2,
    zonaBonus: 'roccia',
    descr: 'Estrae pietra per torri e mura.',
  },
  miniera: {
    id: 'miniera',
    nome: 'Miniera di ferro',
    corto: 'Miniera',
    costo: { legno: 24, pietra: 10 },
    tempo: 11,
    hp: 130,
    maxAddetti: 2,
    zonaBonus: 'ferro',
    descr: 'Estrae minerale di ferro per la Fucina.',
  },
  fucina: {
    id: 'fucina',
    nome: 'Fucina',
    corto: 'Fucina',
    costo: { legno: 22, pietra: 16 },
    tempo: 12,
    hp: 135,
    maxAddetti: 1,
    zonaBonus: 'ferro',
    descr: 'Forgia armi dal ferro per armare soldati e migliorare difese.',
  },
  caserma: {
    id: 'caserma',
    nome: 'Caserma',
    corto: 'Caserma',
    costo: { legno: 28, pietra: 14 },
    tempo: 13,
    hp: 150,
    maxAddetti: 0,
    descr: 'Arma gli abitanti in soldati (riserva o assalto).',
  },
  mercato: {
    id: 'mercato',
    nome: 'Mercato',
    corto: 'Mercato',
    costo: { legno: 26, pietra: 8 },
    tempo: 11,
    hp: 105,
    maxAddetti: 1,
    zonaBonus: 'piazza',
    descr: 'Scambia risorse e genera oro continuo.',
  },
  covo: {
    id: 'covo',
    nome: 'Covo delle spie',
    corto: 'Spie',
    costo: { legno: 26, pietra: 14, oro: 20 },
    tempo: 14,
    hp: 110,
    maxAddetti: 0,
    zonaBonus: 'piazza',
    descr: 'Sblocca spie e sabotaggi sulla mappa.',
  },
  mura: {
    id: 'mura',
    nome: 'Bastione interno',
    corto: 'Mura',
    costo: { legno: 10, pietra: 24 },
    tempo: 10,
    hp: 220,
    maxAddetti: 0,
    descr: 'Rinforza la Porta (+45 HP) e il Castello (+60 HP).',
  },
}

export const TIPI_EDIFICI = Object.keys(EDIFICI)

// Torri sulle 6 piazzole del campo avanzato.
export const TORRI_CAMPO = {
  arcieri: {
    id: 'arcieri',
    nome: 'Torre arcieri',
    corto: 'Arcieri',
    costo: { legno: 16, pietra: 10 },
    tempo: 7,
    raggio: 3.1,
    danno: 13,
    cadenza: 0.72,
    descr: 'Tiro rapido contro colonne leggere.',
  },
  trabucco: {
    id: 'trabucco',
    nome: 'Trabucco',
    corto: 'Trabucco',
    costo: { legno: 22, pietra: 26 },
    tempo: 11,
    raggio: 3.9,
    minimo: 1.1,
    area: 1.0,
    danno: 30,
    cadenza: 2.35,
    descr: 'Pietre ad area che aprono le corazze.',
  },
  brina: {
    id: 'brina',
    nome: 'Obelisco di brina',
    corto: 'Brina',
    costo: { legno: 14, pietra: 22, oro: 12 },
    tempo: 10,
    raggio: 2.7,
    lento: 0.45,
    danno: 4,
    cadenza: 1.1,
    descr: 'Rallenta chi attraversa la strada.',
  },
  specchio: {
    id: 'specchio',
    nome: 'Torre del sole',
    corto: 'Specchio',
    costo: { legno: 14, pietra: 28, oro: 22 },
    tempo: 12,
    raggio: 2.9,
    danno: 22,
    cadenza: 0.9,
    ignoraArm: true,
    descr: 'Raggio concentrato che ignora gli scudi.',
  },
}

export const TIPI_TORRI = Object.keys(TORRI_CAMPO)

// 12 lotti organici del villaggio (esposto = sul viale principale, bersaglio di razzia).
export const LOTTI_VILLAGGIO = [
  { id: 0, x: 2.4, y: 14.0, zona: 'campo', esposto: true, nome: 'Orto nord-ovest' },
  { id: 1, x: 6.5, y: 14.1, zona: 'bosco', esposto: true, nome: 'Margine dei pini' },
  { id: 2, x: 1.4, y: 16.0, zona: 'campo', esposto: false, nome: 'Terrazza ovest' },
  { id: 3, x: 5.5, y: 16.1, zona: 'piazza', esposto: true, nome: 'Crocevia est' },
  { id: 4, x: 7.5, y: 16.2, zona: 'roccia', esposto: false, nome: 'Cresta di pietra' },
  { id: 5, x: 2.4, y: 17.9, zona: 'piazza', esposto: true, nome: 'Angolo della fonte' },
  { id: 6, x: 6.7, y: 18.2, zona: 'ferro', esposto: false, nome: 'Vena rossa' },
  { id: 7, x: 1.5, y: 19.7, zona: 'bosco', esposto: false, nome: 'Boschetto sud' },
  { id: 8, x: 3.6, y: 19.9, zona: 'piazza', esposto: true, nome: 'Slargo dei carri' },
  { id: 9, x: 7.0, y: 20.1, zona: 'roccia', esposto: false, nome: 'Lastrone sud' },
  { id: 10, x: 2.6, y: 21.7, zona: 'campo', esposto: true, nome: 'Campo della rocca' },
  { id: 11, x: 6.2, y: 21.8, zona: 'ferro', esposto: false, nome: 'Fossa del fabbro' },
]

// 6 piazzole difensive lungo le due strade del campo avanzato (ben staccate dalla carreggiata).
export const PIAZZOLE_CAMPO = [
  { id: 't0', x: 3.4, y: 2.3, nome: 'Piazzola alta' },
  { id: 't1', x: 5.6, y: 2.3, nome: 'Piazzola est alta' },
  { id: 't2', x: 4.5, y: 5.2, nome: 'Piazzola centrale' },
  { id: 't3', x: 1.5, y: 8.2, nome: 'Fianco ovest' },
  { id: 't4', x: 4.5, y: 9.2, nome: 'Spalla centrale' },
  { id: 't5', x: 7.5, y: 8.2, nome: 'Fianco est' },
]

export const ZONA_ETICHETTA = {
  campo: 'Terreno fertile',
  bosco: 'Bosco (+legno)',
  roccia: 'Roccia (+pietra)',
  ferro: 'Vena (+ferro)',
  piazza: 'Piazza (+scambi)',
}

// Tipi di unità nemiche / spedizione.
export const TIPI_UNITA = {
  brigante: { nome: 'Brigante', vita: 44, vel: 1.35, danno: 7, arm: 0, oro: 4, peso: 1 },
  fante: { nome: 'Fante', vita: 72, vel: 1.15, danno: 10, arm: 1, oro: 6, peso: 1 },
  scudato: { nome: 'Scudato', vita: 118, vel: 0.92, danno: 11, arm: 3, oro: 9, peso: 2 },
  cavaliere: { nome: 'Cavaliere', vita: 96, vel: 1.72, danno: 14, arm: 1, oro: 11, peso: 2 },
  ariete: { nome: 'Ariete', vita: 210, vel: 0.68, danno: 26, arm: 3, oro: 18, peso: 4, assedio: true },
}

// 10 nodi della mappa 2D (foglio illustrato): 4 sedi + 3 villaggi + 2 rovine + Città Vecchia.
// `vicini` è il grafo delle zone confinanti: si esplora solo dove si può arrivare da una zona scoperta.
export const NODI_MAPPA = [
  { id: 'citta', nome: 'Città Vecchia', tipo: 'corona', x: 50, y: 46, vicini: ['mulino_valle', 'rovine_nord', 'mini_est', 'rovine_sud'], descr: 'Tiene la Corona: controllarla porta alla vittoria per Egemonia.' },
  { id: 'rovere', nome: 'Valdirovo', tipo: 'sede', casata: 'rovere', x: 20, y: 74, vicini: ['mulino_valle', 'rovine_sud'], descr: 'Sede boschiva di Casa Rovere.' },
  { id: 'malerba', nome: 'Brughiera', tipo: 'sede', casata: 'malerba', x: 78, y: 20, vicini: ['mini_est', 'bosco_nero'], descr: 'Roccaforte cremisi di Casa Malerba.' },
  { id: 'salina', nome: 'Portosale', tipo: 'sede', casata: 'salina', x: 80, y: 76, vicini: ['mini_est', 'rovine_sud'], descr: 'Porto mercantile di Casa Salina.' },
  { id: 'fornace', nome: 'Altonevaio', tipo: 'sede', casata: 'fornace', x: 22, y: 22, vicini: ['rovine_nord', 'bosco_nero'], descr: 'Fucine d’alta quota di Casa Fornace.' },
  { id: 'mulino_valle', nome: 'Piana delle Spighe', tipo: 'villaggio', x: 34, y: 60, vicini: ['rovere', 'rovine_nord', 'citta'], premio: { pane: 32, oro: 14 }, descr: 'Granaio libero: puoi trovarci pane e oro.' },
  { id: 'bosco_nero', nome: 'Pineta Alta', tipo: 'villaggio', x: 48, y: 20, vicini: ['fornace', 'malerba', 'rovine_nord'], premio: { legno: 30, oro: 12 }, descr: 'Taglialegna senza vessillo.' },
  { id: 'mini_est', nome: 'Passo del Ferro', tipo: 'villaggio', x: 69, y: 50, vicini: ['malerba', 'salina', 'citta'], premio: { pietra: 24, armi: 2, oro: 16 }, descr: 'Antica cava e fucina contesa.' },
  { id: 'rovine_nord', nome: 'Torre Spezzata', tipo: 'rovina', x: 38, y: 36, vicini: ['fornace', 'mulino_valle', 'bosco_nero', 'citta'], premio: { pietra: 26, oro: 26 }, descr: 'Rovina sorvegliata da predoni.' },
  { id: 'rovine_sud', nome: 'Abbazia Vuota', tipo: 'rovina', x: 56, y: 72, vicini: ['rovere', 'salina', 'citta'], premio: { pane: 20, oro: 30, armi: 1 }, descr: 'Reliquie e scorte nascoste.' },
]

export const viciniDi = (id) => NODI_MAPPA.find((n) => n.id === id)?.vicini ?? []

// 6 missioni speciali dal Covo delle spie.
export const MISSIONI = [
  { id: 'esplora', nome: 'Manda esploratori', costo: { oro: 8 }, durata: 20, prob: 85, bisognoBersaglio: 'luogo', descr: 'Manda esploratori in una zona coperta confinante con una scoperta: la rivela e raccoglie scorte o indizi.' },
  { id: 'spia', nome: 'Spia casata', costo: { oro: 18 }, durata: 28, prob: 75, bisognoBersaglio: 'rivale', descr: 'Rivela torri, truppe e prossima incursione per 5 minuti.' },
  { id: 'ruba', nome: 'Ruba scorte', costo: { oro: 22 }, durata: 32, prob: 58, bisognoBersaglio: 'rivale', descr: 'Sottrae pane, legno e oro. Se fallisce aumenta il rancore.' },
  { id: 'granaio', nome: 'Sabota granaio', costo: { oro: 28 }, durata: 36, prob: 48, bisognoBersaglio: 'rivale', descr: 'Rallenta il rivale per 2 minuti. Se fallisci perdi l’agente.' },
  { id: 'cancello', nome: 'Apri la porta', costo: { oro: 38 }, durata: 42, prob: 34, bisognoBersaglio: 'rivale', descr: 'Al prossimo assalto trovi una torre muta e la porta aperta. Se fallisci perdi l’agente.' },
  { id: 'discordia', nome: 'Semina discordia', costo: { oro: 32 }, durata: 36, prob: 42, bisognoBersaglio: 'rivale', descr: 'Sottrae due soldati al rivale e rinvia i suoi attacchi per 2 minuti.' },
]

// 12 eventi casuali con doppia scelta reale.
export const EVENTI = [
  {
    id: 'raccolto_marcio',
    titolo: 'Raccolto umido nei granai',
    testo: 'La pioggia ha bagnato il grano: serve legna per asciugarlo o razioni magre.',
    a: { label: 'Accendi i forni (−14 legno, +26 pane)', effetto: { legno: -14, pane: 26 } },
    b: { label: 'Razioni ridotte (+6 pane, −22% lavoro 60s)', effetto: { pane: 6, malusLavoro: 60 } },
  },
  {
    id: 'disertori',
    titolo: 'Disertori alla porta',
    testo: 'Tre sbandati chiedono pane e un posto sulle mura. Uno potrebbe fare la spia.',
    a: { label: 'Accoglili (+2 soldati, rischio spia)', effetto: { soldati: 2, rischioSpia: 0.3 } },
    b: { label: 'Scortali via (+18 oro)', effetto: { oro: 18 } },
  },
  {
    id: 'mercante_ferro',
    titolo: 'Carovana del ferro',
    testo: 'Un mercante offre armi forgiate oppure paga bene la tua pietra.',
    a: { label: 'Compra armi (−20 oro, +2 armi)', effetto: { oro: -20, armi: 2 } },
    b: { label: 'Vendi pietra (−15 pietra, +24 oro)', effetto: { pietra: -15, oro: 24 } },
  },
  {
    id: 'campana_crepata',
    titolo: 'La campana spezzata',
    testo: 'Il bronzo della vecchia pieve può diventare armi o oro sonante.',
    a: { label: 'Fondi in armi (+2 armi, morale giù)', effetto: { armi: 2, malusLavoro: 35 } },
    b: { label: 'Vendila ai mercanti (+28 oro)', effetto: { oro: 28 } },
  },
  {
    id: 'frana_gola',
    titolo: 'Frana sulla gola',
    testo: 'Una frana ha scoperto una parete di pietra ma rallenta anche le rotte.',
    a: { label: 'Scava subito (−10 pane, +30 pietra)', effetto: { pane: -10, pietra: 30 } },
    b: { label: 'Lascia i massi (prossima razzia +35s)', effetto: { ritardaRazzia: 35 } },
  },
  {
    id: 'peste_bassa',
    titolo: 'Febbre al quartiere basso',
    testo: 'Qualche capanna tosse: chiudi i lavori oppure paga i cerusici.',
    a: { label: 'Paga i cerusici (−22 oro, tutto attivo)', effetto: { oro: -22 } },
    b: { label: 'Quarantena (lavoro −22% per 55s)', effetto: { malusLavoro: 55, bonusPane: 0 } },
  },
  {
    id: 'carovana_sale',
    titolo: 'Carovana smarrita',
    testo: 'Puoi scortarla al sicuro per oro o sequestrarne le provviste.',
    a: { label: 'Scorta (−12 pane, +30 oro)', effetto: { pane: -12, oro: 30 } },
    b: { label: 'Sequestra (+20 pane, +14 legno, +rancore)', effetto: { pane: 20, legno: 14, rancore: 1 } },
  },
  {
    id: 'predicatore',
    titolo: 'Predicatore del Velo',
    testo: 'La folla lo ascolta invece di lavorare, ma le guardie si fanno più salde.',
    a: { label: 'Ascoltalo (+25% danno difese 90s, −8 legno)', effetto: { buffDifesa: 90, legno: -8 } },
    b: { label: 'Allontanalo (+12 oro di offerte)', effetto: { oro: 12 } },
  },
  {
    id: 'mercenari',
    titolo: 'Compagnia di ventura',
    testo: 'Due veterani cercano paga o vogliono essere pagati per disturbare un rivale.',
    a: { label: 'Assoldali (−28 oro, +2 soldati)', effetto: { oro: -28, soldati: 2 } },
    b: { label: 'Mandali dal rivale (−18 legno, −forza rivale)', effetto: { legno: -18, disturbaRivale: true } },
  },
  {
    id: 'ponte_ceduto',
    titolo: 'Il ponte cede',
    testo: 'Le assi sulla rotta cedono: ripara ora o sfrutta il ritardo del nemico.',
    a: { label: 'Riparalo (−18 legno, +15 oro commerci)', effetto: { legno: -18, oro: 15 } },
    b: { label: 'Sfrutta la breccia (razzia +30s)', effetto: { ritardaRazzia: 30 } },
  },
  {
    id: 'vena_oro',
    titolo: 'Vena lucente sotto le case',
    testo: 'Scavando un pozzo esce oro, ma le fondamenta della casa vicina tremano.',
    a: { label: 'Scava a fondo (+34 oro, −15 legno puntelli)', effetto: { oro: 34, legno: -15 } },
    b: { label: 'Estrai con cautela (+16 oro)', effetto: { oro: 16 } },
  },
  {
    id: 'emissario',
    titolo: 'Emissario notturno',
    testo: 'Offre provviste in cambio di un giuramento ambiguo.',
    a: { label: 'Accetta il dono (+26 pane, +14 oro, rancore)', effetto: { pane: 26, oro: 14, rancore: 1 } },
    b: { label: 'Rifiuta (+10 egemonia)', effetto: { egemonia: 10 } },
  },
]

export const CASTELLO_BASE_HP = 260
export const PORTA_BASE_HP = 150
export const OMINO_COSTO_PANE = 18
export const SOLDATO_COSTO = { pane: 8, armi: 1 }
export const RIPARA_QUOTA = 0.4
export const DEMOLISCI_QUOTA = 0.6
export const MAX_ABITANTI = 30
export const MAX_NEMICI = 48
export const EGEMONIA_VITTORIA = { normale: 100, breve: 50 }
export const ANNUNCIO_RAZZIA = 45
