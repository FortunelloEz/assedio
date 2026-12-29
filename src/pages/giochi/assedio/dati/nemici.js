import { GENTI } from './genti'
import { TRAPPOLE } from './trappole'

// `batti`: [che cosa serve, come si dice]. Quello che in una mappa non si può avere non si consiglia.
// I nemici. `sigla` è la lettera usata nelle ondate. `mura` è quanto costa lasciarlo passare.
export const NEMICI = {
  fante: { sigla: 'f', nome: 'Razziatore', tanti: 'Razziatori', vita: 60, vel: 0.8, arm: 0, danno: 7, mura: 1, oro: 1, gap: 0.8, dice: 'Fante comune. Confronta gli altri nemici con lui.', batti: [[null, 'tutto']] },
  mastino: { sigla: 'm', nome: 'Mastino', tanti: 'Mastini', vita: 46, vel: 1.5, arm: 0, danno: 6, mura: 1, oro: 1, gap: 0.45, scansa: true, dice: 'Corre, e le pietre del trabucco lo mancano finché qualcosa non lo rallenta o lo ferma.', batti: [['fanti', 'fanti'], ['brina', 'brina'], [null, 'il Comandante']] },
  scudato: { sigla: 's', nome: 'Scudato', tanti: 'Scudati', vita: 115, vel: 0.62, arm: 2, danno: 9, mura: 1, oro: 2, gap: 1, scudo: true, dice: 'Lo scudo ferma le frecce che arrivano da davanti.', batti: [[null, 'torri alle sue spalle'], ['mangano', 'trabucco'], ['specchio', 'specchio']] },
  testuggine: { sigla: 't', nome: 'Testuggine', tanti: 'Testuggini', vita: 250, vel: 0.48, arm: 6, danno: 10, mura: 2, oro: 3, gap: 1.8, dentro: 3, dice: 'Un tetto di scudi. Quando cede escono tre razziatori.', batti: [['mangano', 'trabucco e triboli'], ['arcieri', 'frecce di pece']] },
  stormo: { sigla: 'c', nome: 'Stormo', tanti: 'Stormi', vita: 58, vel: 0.95, arm: 0, danno: 0, mura: 1, oro: 1, gap: 0.7, vola: true, dice: 'Vola dritto al castello, sopra strade e squadre.', batti: [['arcieri', 'arcieri e tiratori'], ['brina', 'brina'], ['specchio', 'specchio']] },
  tamburino: { sigla: 'd', nome: 'Tamburino', tanti: 'Tamburini', vita: 100, vel: 0.78, arm: 0, danno: 5, mura: 1, oro: 2, gap: 1, aura: 1.7, dice: 'Chi gli marcia vicino va molto più veloce.', batti: [['arcieri', 'nido del falco'], [null, 'il Comandante'], ['leva', 'una leva']] },
  guaritore: { sigla: 'g', nome: 'Cerusico', tanti: 'Cerusici', vita: 115, vel: 0.68, arm: 0, danno: 4, mura: 1, oro: 3, gap: 1, aura: 1.8, cura: 11, dice: 'Rimette in piedi i feriti che ha intorno. Se una squadra lo ferma, smette.', batti: [['fanti', 'una squadra che lo fermi'], ['arcieri', 'nido del falco o frecce di pece'], ['specchio', 'specchio']] },
  zappatore: { sigla: 'z', nome: 'Zappatore', tanti: 'Zappatori', vita: 125, vel: 0.8, arm: 1, danno: 10, mura: 1, oro: 2, gap: 1, scava: true, dice: 'Fa un pezzo di strada sottoterra, dove non lo tocca nessuno.', batti: [['fanti', 'fanti all’uscita'], [null, 'torri prima della buca']] },
  incendiario: { sigla: 'i', nome: 'Incendiario', tanti: 'Incendiari', vita: 95, vel: 0.85, arm: 0, danno: 6, mura: 1, oro: 2, gap: 1.2, torcia: 1.5, dice: 'Dà fuoco alle torri. Tocca la torre per spegnerla.', batti: [['fanti', 'fanti'], [null, 'il Comandante'], [null, 'torri vicine fra loro']] },
  ariete: { sigla: 'a', nome: 'Ariete', tanti: 'Arieti', vita: 680, vel: 0.36, arm: 14, danno: 0, mura: 4, oro: 8, gap: 5, travolge: true, dice: 'Lento e corazzato. Travolge le squadre.', batti: [['specchio', 'specchio'], ['brina', 'morsa'], ['frana', 'frana']] },
  gelido: { sigla: 'p', nome: 'Gelido', tanti: 'Gelidi', vita: 125, vel: 0.6, arm: 0, danno: 10, mura: 1, oro: 1, gap: 0.8, risorge: true, dice: 'Cade e si rialza una volta, se non lo ferma il fuoco.', batti: [['arcieri', 'frecce di pece'], ['specchio', 'specchio'], ['mangano', 'triboli']] },
  carro: { sigla: 'q', nome: 'Carro del tesoro', tanti: 'Carri del tesoro', vita: 260, vel: 0.75, arm: 0, danno: 0, mura: 0, oro: 45, gap: 1, travolge: true, dice: 'Scappa con l’oro del regno. Se lo fermi è tuo.', batti: [[null, 'tutto, purché in fretta']] },
  campione: { sigla: 'K', nome: 'Il Campione', tanti: 'Campioni', vita: 330, vel: 0.6, arm: 3, danno: 20, mura: 2, oro: 25, gap: 1, scoraggia: true, dice: 'Chiama a duello il Comandante. Se cade, gli altri rallentano per la paura.', batti: [[null, 'il Comandante'], ['fanti', 'fanti']] },
  alfiere: { sigla: 'A', nome: 'L’Alfiere del Cinghiale', vita: 640, vel: 0.42, arm: 8, danno: 28, mura: 4, oro: 6, gap: 4, dice: 'Viene a contare le tue torri. Se fatichi con lui, col suo signore non basta.', batti: [['fanti', 'picchieri'], ['brina', 'morsa'], ['mangano', 'trabucco'], ['specchio', 'specchio']] },
  cinghiale: { sigla: 'X', nome: 'Il Cinghiale di Malerba', vita: 900, vel: 0.36, arm: 8, danno: 45, mura: 12, oro: 0, gap: 1, boss: true, scudo: true, chiama: ['fante', 3, 9], dice: 'Il primo cavaliere della casata nemica. Chiama razziatori. Prima di caricare si ferma e raspa: un ponte alzato, la chiusa o una frana mentre corre lo buttano giù di sella. In sella, le frecce da davanti gli fanno poco.', batti: [['specchio', 'specchio'], ['fanti', 'picchieri'], ['brina', 'morsa'], ['leva', 'una leva mentre carica']] },
  viverna: { sigla: 'Y', nome: 'La Viverna', vita: 1200, vel: 0.33, arm: 4, danno: 0, mura: 12, oro: 0, gap: 1, boss: true, vola: true, soffio: 7, dice: 'Vola sulla strada e soffia fuoco su una torre alla volta. Colpita dalla balista mentre prende fiato precipita, e per otto secondi la raggiungono tutti.', batti: [['balista', 'balista'], ['arcieri', 'nido del falco'], ['specchio', 'specchio']] },
  remuto: { sigla: 'Z', nome: 'Il Re Muto', vita: 2500, vel: 0.27, arm: 9, danno: 60, mura: 12, oro: 0, gap: 1, boss: true, chiama: ['gelido', 3, 10], apre: 0.6, zittisce: 0.5, dice: 'Rialza i caduti. Ferito, apre una breccia nel fianco e poi blocca le tue leve: il Comandante, mandato lì, le libera.', batti: [['specchio', 'occhio di sole'], ['brina', 'morsa'], ['leva', 'tutte e due le leve']] },
  ...GENTI,
}
export const DA_SIGLA = Object.fromEntries(Object.entries(NEMICI).map(([k, v]) => [v.sigla, k]))
// `cresce`: quanto ne guadagna capitolo per capitolo. I colpi dei nemici crescono poco, quindi anche la sua vita.
export const COMANDANTE = { vita: 300, cresce: [1, 1, 1.15, 1.35, 1.25], guarisce: 0.035, danno: 22, cadenza: 0.8, vel: 1.9, ritorno: 18, tiene: 2 }

/** Che cosa ferma questo nemico, fra quello che c'è davvero: `no` sono le torri vietate, `leve` i tipi di leva della mappa. */
export function rimedi(tipo, { no = [], leve = null } = {}) {
  const LEVA = ['frana', 'balista'], c = k => k === null || TRAPPOLE[k] || (k === 'leva' ? !leve || leve.length > 0 : LEVA.includes(k) ? !leve || leve.includes(k) : !no.includes(k))
  return NEMICI[tipo].batti.filter(([k]) => c(k)).map(([, t]) => t).join(', ')
}
export const maiuscola = t => t[0].toUpperCase() + t.slice(1)
