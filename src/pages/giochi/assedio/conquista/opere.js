// Dove si vede ogni opera sul disegno del borgo, in percentuale, e il segno che la rappresenta.
const NEL_BORGO = [
  [88, 88],
  [30, 86],
  [77, 78],
  [92, 62],
  [32, 36],
  [48, 50],
  [66, 38],
  [50, 74],
  [53, 14],
  [57, 62],
  [73, 14],
  [80, 40],
]
const SEGNI = ['ondata', 'trappola', 'mura', 'oro', 'feudi', 'spada', 'fuoco', 'mura', 'corona', 'vendi', 'mira', 'stella']
// Rovere mostra il disegno intero, con la quercia. Le altre casate ne vedono la parte destra.
const DA_ROVERE = [
  [90, 82],
  [57, 64],
  [42, 88],
  [79, 68],
  [50, 24],
  [63, 38],
  [72, 16],
  [47, 46],
  [17, 28],
  [68, 62],
  [77, 40],
  [61, 14],
]
export const segnoDi = (h, i) => {
  const [x, y] = (h ? NEL_BORGO : DA_ROVERE)[i]
  return { n: SEGNI[i], left: x + '%', top: y + '%' }
}
