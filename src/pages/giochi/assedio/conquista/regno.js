export const CASE = [
  [
    'Rovere',
    'Guardaboschi',
    'Quercia antica',
    'Difendi con due uomini in più nei boschi. La quercia estende il bonus a ogni terra.',
    '#165633',
    23,
  ],
  [
    'Malerba',
    'Cavalieri neri',
    'Scuderia',
    'Guadagni tre ori per conquista. La scuderia dà +3 alla forza in attacco.',
    '#8e1824',
    4,
  ],
  [
    'Salina',
    'Balestrieri',
    'Porto',
    'Due uomini in più a metà prezzo in oro. Il porto rende tre ori a stagione.',
    '#18527a',
    29,
  ],
  [
    'Fornace',
    'Mastri d’assedio',
    'Altoforno',
    'Le torri costano meno pietra. L’altoforno dà +4 alla forza contro le sedi rivali.',
    '#88411d',
    1,
  ],
].map(([nome, truppa, opera, dono, colore, sede], id) => ({ id, nome, truppa, opera, dono, colore, sede }))

const luoghi = [
  ['Vetta', 11, 6],
  ['Altonevaio', 24, 15],
  ['Gola del ferro', 40, 8],
  ['Erica', 62, 9],
  ['Brughiera', 82, 13],
  ['Faglia', 10, 23],
  ['Miniera', 33, 23],
  ['Guado alto', 50, 18],
  ['Cardeto', 66, 21],
  ['Torrione', 90, 24],
  ['Passo bianco', 13, 30],
  ['Ponte del ferro', 26, 35],
  ['Ponte delle spine', 74, 35],
  ['Rocca rossa', 88, 30],
  ['Conca', 9, 41],
  ['Città Vecchia', 50, 39],
  ['Radura', 91, 41],
  ['Bosco dei cervi', 22, 46],
  ['Ponte del grano', 50, 55],
  ['Vigneti', 75, 48],
  ['Cedri', 10, 54],
  ['Selva', 33, 54],
  ['Dogana', 89, 55],
  ['Valdirovo', 20, 68],
  ['Querceto', 35, 62],
  ['Guado basso', 49, 66],
  ['Argine', 64, 60],
  ['Vasche', 80, 63],
  ['Mulino', 12, 77],
  ['Portosale', 73, 75],
  ['Molo', 90, 73],
  ['Spighe', 28, 80],
  ['Piana', 42, 86],
  ['Faro', 63, 87],
  ['Scogli', 87, 89],
]
export const TERRE = luoghi.map(([nome, x, y], id) => ({
  id,
  nome,
  x,
  y,
  vie: [],
  casa: CASE.findIndex((c) => c.sede === id),
}))
for (const via of [
  [0, 1, 2, 7, 3, 4, 9, 13, 16, 19, 26, 29, 30, 34, 33, 32, 31, 28, 23, 20, 14, 10, 5, 0],
  [5, 1, 6, 2],
  [6, 10, 11, 15, 12, 13, 8, 4],
  [6, 7, 8, 9],
  [6, 11, 17, 20],
  [8, 12, 19, 22, 27, 30],
  [14, 17, 21, 24, 23, 31, 24, 25, 26, 27, 29, 33],
  [21, 18, 26],
  [18, 15],
  [17, 24],
  [25, 32],
  [16, 22],
  [27, 19],
  [24, 18],
])
  for (let i = 1; i < via.length; i++) {
    const a = via[i - 1],
      b = via[i]
    TERRE[a].vie.push(b)
    TERRE[b].vie.push(a)
  }

export const RIS = ['Grano', 'Legno', 'Pietra', 'Oro']
export const ETA = ['Borgo', 'Castello', 'Regno']
export const OPERE = [
  ['Campi', '+3 grano', [0, 3, 0, 0]],
  ['Segheria', '+3 legno', [2, 0, 0, 0]],
  ['Cava', '+3 pietra', [0, 4, 0, 0]],
  ['Miniera', '+3 oro', [0, 3, 2, 0]],
  ['Case', 'Due lavoratori in più', [0, 5, 1, 0]],
  ['Caserma', '+2 per reclutamento', [0, 6, 3, 0]],
  ['Fucina', '+2 in attacco', [0, 4, 5, 2]],
  ['Mura', '+4 in difesa al borgo', [0, 2, 6, 0]],
  ['Opera di casata', 'Dal Castello', [0, 6, 5, 5]],
  ['Mercato', 'Cambia due per due', [0, 5, 2, 0]],
  ['Torre di guardia', 'Esplora due passi intorno alla sede', [0, 2, 4, 0]],
  ['Ospizio', 'Recupera due uomini dopo una vittoria', [0, 5, 4, 3]],
]
export const TORRI = ['Arcieri', 'Trabucco', 'Brina', 'Specchio']
export const EVENTI = [
  [
    'I granai sotto la neve',
    'I mugnai chiedono legna per asciugare il raccolto.',
    ['Alimenta i forni', 6, -3, 0, 0],
    ['Distribuisci razioni', 2, 0, 0, 0],
  ],
  ['La campana spezzata', 'Il bronzo della vecchia chiesa è tuo.', ['Vendilo', 0, 0, 0, 5], ['Fondi rinforzi', 0, 0, 5, 0]],
  [
    'Disertori',
    'Tre uomini chiedono un posto sulle mura.',
    ['Accoglili', -3, 0, 0, 0, 3],
    ['Scortali al confine', 0, 0, 0, 3],
  ],
  ['Fiera del sale', 'I mercanti salpano al tramonto.', ['Compra travi', 0, 7, 0, -2], ['Riscuoti il dazio', 0, 0, 0, 3]],
  ['Frana al valico', 'Una cava emerge dal ghiaccio.', ['Manda operai', -2, 0, 8, 0], ['Recupera i carri', 0, 4, 0, 0]],
  [
    'Il prezzo del giuramento',
    'Un emissario offre grano e chiede due stagioni di pace. Poi tornerà per un favore.',
    ['Accetta', 8, 0, 0, 0],
    ['Rifiuta', 0, 0, 0, 2],
  ],
  [
    'Il debito del grano',
    'Ora il tuo creditore reclama il pedaggio dei ponti. Pagalo per prolungare la tregua o affronta i suoi rinforzi.',
    ['Onora il patto', 0, 0, 0, -4],
    ['Strappa il sigillo · +4 uomini al rivale', 0, 0, 0, 0],
  ],
]
export const costo = (v) =>
  v
    .map((n, i) => (n ? (n > 0 ? n : '−' + Math.abs(n)) + ' ' + RIS[i].toLowerCase() : ''))
    .filter(Boolean)
    .join(' · ')
export const stagione = (t) => ['Primavera', 'Estate', 'Autunno', 'Inverno'][(t - 1) % 4]
