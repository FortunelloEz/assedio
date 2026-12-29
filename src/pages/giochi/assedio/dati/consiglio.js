import { PATTI } from './patti'
import { STORIE } from './storie'

// Il consiglio: fra un'ondata e l'altra arriva qualcuno con una proposta. Due risposte, conseguenze scritte.
// Effetti: oro, mura, k (moltiplicatori) per `per` ondate, nemici che si aggiungono alla prossima, rischio = [probabilità, effetto se va male].
export const CARTE = [
  { id: 'mercenari', chi: 'Una compagnia di ventura', dice: 'Combattono per chi paga. Ieri pagava l’altro.', scelte: [
    { t: 'Pagali', nota: '−50 monete. Squadre più forti del 40% per tre ondate.', oro: -50, k: { 'vita.soldati': 1.4, 'danno.soldati': 1.4 }, per: 3 },
    { t: 'Mandali via', nota: 'Quattro di loro passano al nemico nella prossima ondata.', nemici: '4s' }] },
  { id: 'nipote', chi: 'Il nipote del conte', dice: 'Vuole comandare una torre. Non ne ha mai vista una.', scelte: [
    { t: 'Accontentalo', nota: '+70 monete dallo zio. Le torri tirano il 10% più piano per due ondate.', oro: 70, k: { cadenza: 1.1 }, per: 2 },
    { t: 'Rispediscilo a casa', nota: 'Lo zio si offende: niente rendita alla prossima ondata.', k: { rendita: 0 }, per: 1 }] },
  { id: 'fabbro', chi: 'Il fabbro', dice: 'Ha ferro per le punte o per le corazze, non per tutte e due.', scelte: [
    { t: 'Punte', nota: 'Arcieri: 20% di danno in più per tre ondate.', k: { 'danno.arcieri': 1.2 }, per: 3 },
    { t: 'Corazze', nota: 'Squadre e Comandante: 40% di vita in più per tre ondate.', k: { 'vita.soldati': 1.4, 'vita.comandante': 1.4 }, per: 3 }] },
  { id: 'spia', chi: 'Una donna col cappuccio', dice: 'Sa da dove arriveranno. Vuole essere pagata prima.', scelte: [
    { t: 'Paga', nota: '−30 monete. I nemici hanno il 15% di vita in meno per due ondate. Una volta su quattro mentiva.', oro: -30, k: { vitaNemici: 0.85 }, per: 2, rischio: [0.25, { dice: 'Mentiva. Il campo nemico era pronto.', nemici: '5f' }] },
    { t: 'Lasciala andare', nota: 'Non succede niente.' }] },
  { id: 'muratori', chi: 'I muratori', dice: 'I muratori indicano una crepa nelle mura. Il preventivo era già pronto.', scelte: [
    { t: 'Ripara', nota: '−45 monete, +2 mura.', oro: -45, mura: 2 },
    { t: 'Reggeranno', nota: '+15 monete risparmiate.', oro: 15 }] },
  { id: 'banchiere', chi: 'Il banchiere', dice: 'Ti offre un prestito. Ha già preparato il conto.', scelte: [
    { t: 'Prendi il prestito', nota: '+90 monete subito, 25 in meno di rendita per quattro ondate.', oro: 90, k: { '+rendita': -25 }, per: 4 },
    { t: 'Rifiuta', nota: 'Non succede niente.' }] },
  { id: 'carovana', chi: 'Una carovana', dice: 'Chiede di passare dalla porta mentre fuori si combatte.', scelte: [
    { t: 'Apri la porta', nota: '+60 monete. Alla prossima ondata arrivano sei mastini in più.', oro: 60, nemici: '6m' },
    { t: 'Tienila chiusa', nota: 'Non succede niente.' }] },
  { id: 'ostaggio', chi: 'Un araldo nemico', dice: 'Rivuole il prigioniero. È un cugino, ma di quelli importanti.', scelte: [
    { t: 'Restituiscilo', nota: '+80 monete di riscatto. I nemici corrono il 10% in più per due ondate.', oro: 80, k: { velNemici: 1.1 }, per: 2 },
    { t: 'Tienilo', nota: 'I nemici esitano: 10% più lenti per due ondate.', k: { velNemici: 0.9 }, per: 2 }] },
  { id: 'ingegnere', chi: 'Un ingegnere in esilio', dice: 'Ha costruito metà delle leve del regno. L’altra metà non funziona.', scelte: [
    { t: 'Le leve', nota: 'Tornano pronte il 40% prima per tre ondate.', k: { leva: 0.6 }, per: 3 },
    { t: 'I trabucchi', nota: '25% di danno in più per tre ondate.', k: { 'danno.mangano': 1.25 }, per: 3 }] },
  { id: 'veggente', chi: 'La vecchia del pozzo', dice: 'Dice che farà freddo. Lo dice ogni anno, ma stavolta ride.', scelte: [
    { t: 'Ascoltala', nota: 'La brina rallenta il 25% in più per tre ondate.', k: { lento: 1.25 }, per: 3 },
    { t: 'Accendi gli specchi', nota: 'Specchi: 20% di danno in più per tre ondate.', k: { 'danno.specchio': 1.2 }, per: 3 }] },
  { id: 'banchetto', chi: 'I capi delle guardie', dice: 'Vogliono un banchetto prima della prossima battaglia. E anche dopo.', scelte: [
    { t: 'Banchetto', nota: '−35 monete. Il Comandante torna in campo in metà tempo per quattro ondate.', oro: -35, k: { ritorno: 0.5 }, per: 4 },
    { t: 'Pane e acqua', nota: 'Squadre più deboli del 15% per due ondate.', k: { 'vita.soldati': 0.85 }, per: 2 }] },
  { id: 'disertore', chi: 'Un disertore', dice: 'Conosce i sentieri del nemico. O è venuto a contare i nostri.', scelte: [
    { t: 'Fidati', nota: '15% di danno in più a tutte le torri per due ondate. Una volta su tre tradisce.', k: { danno: 1.15 }, per: 2, rischio: [0.33, { dice: 'Ha aperto il portello di notte. Una pietra di mura è venuta giù.', mura: -1 }] },
    { t: 'In cella', nota: 'Non succede niente.' }] },
  { id: 'raccolto', chi: 'Il mugnaio', dice: 'Il grano è maturo adesso. Adesso però c’è una guerra.', scelte: [
    { t: 'Mietete', nota: '+15 monete a ondata per tre ondate. Le squadre sono nei campi: 20% di vita in meno.', k: { '+rendita': 15, 'vita.soldati': 0.8 }, per: 3 },
    { t: 'Tutti alle mura', nota: '+1 mura.', mura: 1 }] },
  { id: 'erede', chi: 'Un ragazzo che dice di essere l’erede', dice: 'Mostra il sigillo di famiglia, ma ogni volta racconta una storia diversa.', scelte: [
    { t: 'Riconoscilo', nota: '−40 monete. Tutto costa il 12% in meno per tre ondate.', oro: -40, k: { costo: 0.88 }, per: 3 },
    { t: 'Prendi l’anello', nota: '+40 monete.', oro: 40 }] },
  ...STORIE,
  ...PATTI,
]
const VUOLE = { arcieri: 'arcieri', mangano: 'mangano', specchio: 'specchio', brina: 'brina' }
/** Una carta esce solo se tutte e due le risposte servono a qualcosa in questa mappa. */
export const adatta = (carta, { no = [], leve = [] }) => carta.scelte.every(s => Object.keys(s.k ?? {}).every(k => (k === 'leva' ? leve.length > 0 : k === 'lento' ? !no.includes('brina') : !no.includes(VUOLE[k.split('.')[1]]))))
// Senza alba: ogni cinque ondate un dono per tutta la partita, uno su tre.
export const DONI = [
  { id: 'd1', nome: 'Corde nuove', nota: 'Arcieri: 15% di danno in più.', k: { 'danno.arcieri': 1.15 } },
  { id: 'd2', nome: 'Pietre squadrate', nota: 'Trabucchi: 15% di danno in più.', k: { 'danno.mangano': 1.15 } },
  { id: 'd3', nome: 'Lenti pulite', nota: 'Specchi: 15% di danno in più.', k: { 'danno.specchio': 1.15 } },
  { id: 'd4', nome: 'Freddo antico', nota: 'La brina rallenta il 10% in più.', k: { lento: 1.1 } },
  { id: 'd5', nome: 'Veterani', nota: 'Squadre: un quarto di vita e danno in più.', k: { 'vita.soldati': 1.25, 'danno.soldati': 1.25 } },
  { id: 'd6', nome: 'Tributo', nota: '10 monete in più a ondata.', k: { '+rendita': 10 } },
  { id: 'd7', nome: 'Pietra su pietra', nota: '+3 mura.', mura: 3 },
  { id: 'd8', nome: 'Ruote oliate', nota: 'La leva torna pronta il 20% prima.', k: { leva: 0.8 } },
  { id: 'd9', nome: 'Il mantello', nota: 'Comandante: 40% di vita e danno in più.', k: { 'vita.comandante': 1.4, 'danno.comandante': 1.4 } },
  { id: 'd10', nome: 'Torri più alte', nota: 'Tutte le torri vedono il 6% più lontano.', k: { raggio: 1.06 } },
]
