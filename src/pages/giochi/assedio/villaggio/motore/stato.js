// Stato puro e serializzabile (v: 1) per Assedio · Villaggio vivo.
import {
  CASATE,
  EDIFICI,
  EVENTI,
  MAX_ABITANTI,
  TORRI_CAMPO,
  CASTELLO_BASE_HP,
  LOTTI_VILLAGGIO,
  NODI_MAPPA,
  PIAZZOLE_CAMPO,
  PORTA_BASE_HP,
  casataDi,
  viciniDi,
} from './costanti'
import { posRiservaSoldato, posRiposoOmino } from './strada'

export const SCHEMA_V = 1

function creaRivale(casata, indice, seme) {
  const c = casataDi(casata.id)
  const carattere =
    c.id === 'malerba' ? 'aggressivo' : c.id === 'salina' ? 'mercante' : c.id === 'fornace' ? 'fortezza' : 'prudente'
  return {
    id: c.id,
    nome: c.nome,
    colore: c.colore,
    carattere,
    viva: true,
    risorse: { pane: 42, legno: 42, pietra: 24, armi: 2, oro: 28 },
    abitanti: 4,
    soldati: 3 + (indice % 2),
    torri: [
      { id: 't0', tipo: 'arcieri', liv: 1 },
      { id: 't1', tipo: indice === 2 ? 'trabucco' : 'arcieri', liv: 1 },
    ],
    portaHp: 130,
    portaMax: 130,
    castelloHp: 220,
    castelloMax: 220,
    rancore: 0,
    treguaFino: 0,
    prossimoAttacco: 150 + indice * 75 + ((seme + indice * 37) % 35),
    granoSabotatoFino: 0,
    portaAperta: false,
    torreMuta: false,
    spiatoFino: 0,
    forzaBase: 3,
    ultimeAzioni: '',
  }
}

export function nuovaPartita({ casata = 'rovere', modo = 'normale', seme = 1 } = {}) {
  const c = casataDi(casata)
  const s = (seme | 0) || 1
  const lotti = LOTTI_VILLAGGIO.map((l) => ({
    id: l.id,
    tipo: null,
    liv: 1,
    hp: 0,
    maxHp: 0,
    progresso: 0,
    pronto: false,
    addetti: 0,
    danneggiato: false,
    spento: false,
    colpoT: 0,
  }))

  const piazzole = PIAZZOLE_CAMPO.map((p) => ({
    id: p.id,
    tipo: null,
    liv: 1,
    progresso: 0,
    pronto: false,
    cad: 0,
    mutaFino: 0,
  }))

  // Si parte con 2 abitanti liberi davanti al castello e una riserva minima.
  const abitanti = [0, 1].map((i) => {
    const p = posRiposoOmino(i)
    return {
      id: i + 1,
      ruolo: 'lavoratore',
      lotto: null,
      stato: 'fermo',
      x: p.x,
      y: p.y,
      porta: null,
      qta: 0,
      progresso: 0,
      rifugiato: false,
    }
  })

  abitanti.push({ id: 3, ruolo: 'soldato', lotto: null, stato: 'riserva', ...posRiservaSoldato(0) })

  const rivali = CASATE.filter((x) => x.id !== c.id).map((x, idx) => creaRivale(x, idx, s))

  const nodi = NODI_MAPPA.map((n) => ({
    id: n.id,
    // All'inizio si vede solo la propria città: il resto è nella nebbia finché gli esploratori non lo svelano.
    scoperto: n.id === c.id,
    presidio: n.id === c.id ? c.id : n.tipo === 'sede' ? n.casata : null,
    saccoFino: 0,
  }))

  return {
    v: SCHEMA_V,
    id: `v_${s}_${c.id}`,
    seme: s,
    dado: s,
    modo: modo === 'breve' ? 'breve' : 'normale',
    casata: c.id,
    t: 0,
    pausa: false,
    pausaAuto: false,
    vel: 1,
    idSeq: 100,
    risorse: {
      pane: 48,
      legno: c.id === 'salina' ? 40 : 52,
      pietra: c.id === 'fornace' ? 32 : 22,
      armi: 2,
      oro: c.id === 'salina' ? 50 : 30,
    },
    stock: {
      grano: 8,
      ferro: c.id === 'fornace' ? 6 : 2,
    },
    lettiBase: 5,
    lotti,
    piazzole,
    abitanti,
    soldati: [
      {
        id: 10,
        tipo: 'fante',
        vita: 82,
        vitaMax: 82,
        danno: 11,
        ...posRiservaSoldato(0),
        cad: 0,
        bersaglio: null,
        inSpedizione: false,
        abitanteId: 3,
      },
    ],
    portaHp: PORTA_BASE_HP,
    portaMax: PORTA_BASE_HP,
    portaRotta: false,
    castelloHp: CASTELLO_BASE_HP,
    castelloMax: CASTELLO_BASE_HP,
    castelloCad: 0,
    nemici: [],
    colpi: [],
    codaOndata: [],
    prossimaRazzia: {
      da: 'briganti',
      nome: 'Briganti della strada',
      quando: 105,
      annunciata: false,
      quanti: 6,
      forza: 1,
    },
    ondataNumero: 0,
    inAllarme: false,
    ultimaOndataT: 0,
    rivali,
    nodi,
    missioniAttive: [],
    eventoAttivo: null,
    prossimoEventoT: 75,
    eventiUsati: [],
    egemonia: 0,
    controlloCitta: false,
    effetti: {
      malusLavoroFino: 0,
      buffDifesaFino: 0,
      fameTempo: 0,
      spiaScopertaFino: 0,
    },
    attacco: null,
    guidaChiusa: false,
    guidaPasso: 0,
    fine: null,
    stats: {
      edificiCostruiti: 0,
      nemiciAbbattuti: 0,
      razzieRespinte: 0,
      porteCadute: 0,
      attacchiVinti: 0,
      soldatiPersi: 0,
      missioniRiuscite: 0,
      eventiScelti: 0,
    },
    diario: ['Benvenuto al borgo. Due omini attendono davanti al Castello.'],
    ev: [],
  }
}

export function registra(S, msg) {
  S.diario.unshift(`${Math.floor(S.t)}s · ${msg}`)
  if (S.diario.length > 24) S.diario.length = 24
}

export function lettiTotali(S) {
  const extra = S.lotti.reduce((sum, l) => sum + (l.pronto && l.tipo === 'casa' && !l.spento ? 3 : 0), 0)
  return Math.min(MAX_ABITANTI, S.lettiBase + extra)
}

export function popTotale(S) {
  return S.abitanti.length
}

export function lavoratoriLiberi(S) {
  return S.abitanti.filter((a) => a.ruolo === 'lavoratore' && a.lotto === null && !a.inMissione)
}

export function soldatiRiserva(S) {
  return S.soldati.filter((u) => !u.inSpedizione && u.vita > 0)
}

export function haCovo(S) {
  return S.lotti.some((l) => l.tipo === 'covo' && l.pronto && !l.spento)
}

/** Una zona coperta si può esplorare solo se confina con una già scoperta. */
export function zonaEsplorabile(S, id) {
  return viciniDi(id).some((v) => S.nodi.find((n) => n.id === v)?.scoperto)
}

export function haCaserma(S) {
  return S.lotti.some((l) => l.tipo === 'caserma' && l.pronto && !l.spento)
}

export function haFucina(S) {
  return S.lotti.some((l) => l.tipo === 'fucina' && l.pronto && !l.spento)
}

export function haMercato(S) {
  return S.lotti.some((l) => l.tipo === 'mercato' && l.pronto && !l.spento)
}

export function bonusZona(lottoDef, tipo) {
  if (!lottoDef || !tipo) return 1
  if (lottoDef.zona === 'campo' && (tipo === 'campo' || tipo === 'mulino')) return 1.25
  if (lottoDef.zona === 'bosco' && tipo === 'taglialegna') return 1.25
  if (lottoDef.zona === 'roccia' && tipo === 'cava') return 1.25
  if (lottoDef.zona === 'ferro' && (tipo === 'miniera' || tipo === 'fucina')) return 1.25
  if (lottoDef.zona === 'piazza' && tipo === 'mercato') return 1.2
  return 1
}

export function prossimoSuggerimento(S) {
  if (S.guidaChiusa || S.fine) return null
  if (S.inAllarme) return S.portaRotta ? 'Porta caduta: il Castello e le riserve reggono il viale!' : 'Razzia in arrivo: tocca Campo per seguire le torri.'
  if (S.eventoAttivo) return 'Un messaggero attende una tua scelta.'
  if (S.portaRotta) return 'Razzia respinta. Tocca Borgo per riparare la Porta e il Castello.'
  if (S.lotti.some(l => l.spento)) return 'Tocca gli edifici cerchiati in rosso per ripararli e rimandarci i lavoratori.'
  if (S.lotti.some(l => l.tipo === 'campo' && !l.pronto)) return S.pausa ? 'Riprendi il tempo per completare il Campo.' : 'Il Campo è in costruzione. Nel frattempo scegli un lotto per il Taglialegna.'
  const haCampo = S.lotti.some((l) => l.tipo === 'campo')
  if (!haCampo) return 'Tocca un cerchio giallo per costruire un Campo di grano.'
  const campoLav = S.lotti.some((l) => l.tipo === 'campo' && l.addetti > 0)
  if (!campoLav) {
    return lavoratoriLiberi(S).length > 0
      ? 'Tocca il Campo e premi + per mandare un omino a mietere.'
      : 'Tocca Borgo → + Abitante per avere nuove braccia al lavoro.'
  }
  const haBosco = S.lotti.some((l) => l.tipo === 'taglialegna')
  if (!haBosco) return 'Costruisci un Taglialegna per sostenere i cantieri.'
  if (!S.lotti.some(l => l.tipo === 'taglialegna' && l.addetti)) return lavoratoriLiberi(S).length
    ? 'Quando il Taglialegna è pronto, toccalo e premi + per produrre legno.'
    : 'Tocca Borgo e crea un abitante per il Taglialegna.'
  const haTorre = S.piazzole.some((p) => p.tipo)
  if (!haTorre) return 'Scorri in alto su Campo e alza la prima Torre arcieri.'
  const haCas = S.lotti.some((l) => l.tipo === 'caserma')
  if (!haCas) return 'Costruisci una Caserma per armare nuove riserve.'
  const haC = S.lotti.some((l) => l.tipo === 'covo')
  if (!haC && S.t > 90) return 'Alza il Covo delle spie per esplorare e indebolire i rivali.'
  if (S.nodi.some((n) => !n.scoperto && zonaEsplorabile(S, n.id))) return 'Da Mappa manda gli esploratori nelle zone vicine: svelano il regno.'
  return null
}

export function validaStato(S) {
  if (!S || !CASATE.some(c => c.id === S.casata)) return false
  const liste = ['soldati', 'nemici', 'colpi', 'codaOndata', 'missioniAttive', 'eventiUsati', 'diario', 'ev', 'nodi', 'abitanti', 'rivali', 'lotti', 'piazzole']
  if (liste.some(k => !Array.isArray(S[k]) || S[k].some(x => x == null))) return false
  if (!S.stats || !S.effetti || !S.stock || !Number.isFinite(S.t) ||
      !['pane','legno','pietra','armi','oro'].every(k => Number.isFinite(S.risorse?.[k]))) return false
  if (S.attacco && (!S.rivali.some(r => r.id === S.attacco.rivaleId) ||
      !['riserve','inCampo','colpi','torri'].every(k => Array.isArray(S.attacco[k])))) return false
  return (
    S.v === SCHEMA_V &&
    S.lotti.length === LOTTI_VILLAGGIO.length &&
    S.lotti.every((l, i) => l.id === i && (!l.tipo || Object.hasOwn(EDIFICI,l.tipo))) &&
    S.piazzole.length === PIAZZOLE_CAMPO.length &&
    S.piazzole.every((p, i) => p.id === PIAZZOLE_CAMPO[i].id && (!p.tipo || Object.hasOwn(TORRI_CAMPO,p.tipo))) &&
    S.nodi.length === NODI_MAPPA.length &&
    S.rivali.length === CASATE.length - 1 &&
    S.rivali.every(r => Array.isArray(r.torri) && r.risorse) &&
    (!S.eventoAttivo || EVENTI.some(e => e.id === S.eventoAttivo)) &&
    Number.isFinite(S.castelloHp)
  )
}
