// Corde, legno, pietra e corni: tutto sintetizzato, nessun file da scaricare.
import { IMPREVISTI } from './dati/imprevisti'
let ctx = null, uscita = null, musica = null, acceso = true
export function apri() {
  const AC = window.AudioContext || window.webkitAudioContext
  if (!AC) return null
  if (!ctx) {
    ctx = new AC()
    const freno = ctx.createDynamicsCompressor()
    uscita = ctx.createGain(); uscita.gain.value = 0.42
    musica = ctx.createGain(); musica.gain.value = 0.2
    uscita.connect(freno); musica.connect(freno); freno.connect(ctx.destination)
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {})
  return ctx
}
export const banco = () => (ctx ? { ctx, musica } : null)

export function nota(f, quando, durata, forza, tipo = 'sine', arrivo = f, verso = uscita, attacco = 0.005) {
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + quando
  o.type = tipo
  o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, arrivo), t + durata)
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(forza, t + attacco); g.gain.exponentialRampToValueAtTime(0.0001, t + durata)
  o.connect(g).connect(verso); o.start(t); o.stop(t + durata + 0.02)
}
export function colpo(quando, durata, forza, banda, q = 1.2, verso = uscita) {
  const n = Math.ceil(ctx.sampleRate * durata), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0)
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2.6
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain()
  s.buffer = b; f.type = 'bandpass'; f.frequency.value = banda; f.Q.value = q; g.gain.value = forza
  s.connect(f).connect(g).connect(verso); s.start(ctx.currentTime + quando)
}
const corno = (f, t, d, k = 0.16) => { nota(f, t, d, k, 'sawtooth', f * 0.995, uscita, 0.08); nota(f / 2, t, d, k * 0.8, 'triangle', f / 2, uscita, 0.08) }

const VOCI = {
  freccia: () => { colpo(0, 0.07, 0.16, 3200, 2); nota(620, 0, 0.05, 0.05, 'triangle', 240) },
  mangano: () => { colpo(0, 0.12, 0.35, 420); nota(150, 0, 0.14, 0.2, 'triangle', 70) },
  schianto: () => { colpo(0, 0.3, 0.6, 240, 0.7); nota(85, 0, 0.26, 0.35, 'sine', 38) },
  brina: () => [1760, 2349, 2794].forEach((f, i) => nota(f, i * 0.035, 0.3, 0.035)),
  ghiaccio: () => { colpo(0, 0.35, 0.5, 2600, 0.8); [1568, 2093, 2637].forEach((f, i) => nota(f, i * 0.05, 0.4, 0.05)) },
  spada: () => { colpo(0, 0.05, 0.14, 5200, 5); nota(2100, 0, 0.08, 0.025, 'square', 1700) },
  cade: () => { colpo(0, 0.1, 0.16, 700); nota(180, 0, 0.12, 0.09, 'triangle', 90) },
  oro: () => [1319, 1760].forEach((f, i) => nota(f, i * 0.05, 0.16, 0.06)),
  costruita: () => { [0, 0.09, 0.2].forEach((t, i) => colpo(t, 0.08, 0.5, 650 + i * 300)); nota(98, 0, 0.5, 0.2, 'triangle', 196); [0.32, 0.38, 0.44].forEach(t => colpo(t, 0.03, 0.25, 2600, 4)) },
  migliorata: () => { [0, 0.08].forEach(t => colpo(t, 0.06, 0.5, 2300, 5)); [392, 523, 659, 784].forEach((f, i) => nota(f, 0.06 + i * 0.06, 0.35, 0.11, 'triangle')) },
  venduta: () => { colpo(0, 0.35, 0.4, 380, 0.7); nota(880, 0.14, 0.2, 0.08) },
  ondata: () => { corno(196, 0, 0.55); corno(294, 0.42, 0.95) },
  boss: () => { corno(98, 0, 1.4, 0.24); corno(104, 0.1, 1.5, 0.2); [0, 0.5, 1].forEach(t => { colpo(t, 0.3, 0.8, 110, 0.7); nota(62, t, 0.4, 0.5, 'sine', 34) }) },
  respinta: () => [392, 494, 587, 784].forEach((f, i) => nota(f, i * 0.1, 0.5, 0.11, 'triangle')),
  muro: () => { colpo(0, 0.5, 0.95, 170, 0.6); nota(70, 0, 0.5, 0.55, 'sine', 30); colpo(0.12, 0.4, 0.4, 900, 0.7) },
  fuoco: () => { colpo(0, 0.7, 0.4, 900, 0.5); nota(220, 0, 0.3, 0.09, 'sawtooth', 110) },
  spento: () => colpo(0, 0.55, 0.4, 5200, 0.5),
  leva: () => { [0, 0.07, 0.14, 0.21].forEach(t => colpo(t, 0.03, 0.4, 1900, 4)); nota(75, 0.2, 0.6, 0.4, 'triangle', 42); colpo(0.24, 0.6, 0.6, 260, 0.6) },
  allarme: () => [0, 0.18, 0.36].forEach(t => nota(587, t, 0.13, 0.13, 'square', 560)),
  ordine: () => nota(523, 0, 0.09, 0.09, 'triangle', 784),
  tocco: () => colpo(0, 0.035, 0.22, 1700, 2),
  no: () => nota(196, 0, 0.14, 0.12, 'triangle', 147),
  carta: () => { colpo(0, 0.16, 0.28, 4200, 0.7); nota(440, 0.08, 0.3, 0.07) },
  accende: () => nota(990, 0, 0.35, 0.025, 'sine', 1480),
  capo: () => { colpo(0, 0.15, 0.4, 500); nota(233, 0, 0.7, 0.17, 'triangle', 110) },
  vinta: () => { [262, 330, 392, 523].forEach((f, i) => corno(f, i * 0.24, 0.6, 0.12)); [523, 659, 784].forEach(f => nota(f, 1, 1.7, 0.09, 'triangle')) },
  peste: () => { nota(116, 0, 0.7, 0.13, 'sawtooth', 98); nota(123, 0.05, 0.7, 0.1, 'sawtooth', 92); colpo(0.05, 0.5, 0.15, 1400, 0.6) },
  persa: () => { corno(196, 0, 0.8, 0.16); corno(175, 0.7, 0.8, 0.15); corno(147, 1.4, 1.8, 0.16); nota(55, 0.2, 2.4, 0.3, 'sine', 32) },
}
// Trenta frecce nello stesso istante sono un rumore solo: ogni voce ha un intervallo minimo.
const PAUSA = { freccia: 70, spada: 90, cade: 60, brina: 260, schianto: 90, mangano: 80, accende: 400, oro: 200 }, ultima = {}
export const accendi = v => { acceso = v }
export function suona(nome) {
  if (!acceso || !VOCI[nome] || document.hidden) return
  const ora = performance.now()
  if (ora - (ultima[nome] ?? -1e9) < (PAUSA[nome] ?? 30)) return
  ultima[nome] = ora
  try { if (apri()) VOCI[nome]() } catch { /* il gioco si gioca anche muto */ }
}
const FATTO = {
  opera: 'costruita', trappola: 'costruita', scatta: 'schianto', sfonda: 'schianto', ospiti: 'ondata', agguato: 'allarme',
  schianto: 'schianto', cade: 'cade', costruita: 'costruita', migliorata: 'migliorata', venduta: 'venduta', respinta: 'respinta', muro: 'muro', fuoco: 'fuoco', torcia: 'fuoco', soffio: 'fuoco',
  spento: 'spento', leva: 'leva', imprevisto: 'allarme', breccia: 'boss', fiuta: 'allarme', sprona: 'boss', disarcionato: 'schianto', abbattuta: 'schianto', mirata: 'allarme', muta: 'ghiaccio', libera: 'respinta', cambia: 'muro', ordine: 'ordine', vinta: 'vinta', persa: 'persa', spada: 'spada', para: 'spada', accende: 'accende', perde: 'capo', torna: 'respinta',
}
/** I fatti del motore diventano rumori. */
export function racconta(ev) {
  for (const e of ev) {
    if (e.t === 'tira') suona(e.tipo === 'mangano' ? 'mangano' : 'freccia')
    else if (e.t === 'brina') suona(e.blocca ? 'ghiaccio' : 'brina')
    else if (e.t === 'ondata') suona(e.boss ? 'boss' : 'ondata')
    else if (e.t === 'imprevisto' && IMPREVISTI[e.tipo].aiuta) suona('ondata')
    else if (e.t === 'perde' && !e.capo) continue
    else if (e.t === 'legge') suona(e.esito === 'salva' ? 'respinta' : 'boss')
    else if (e.t === 'peste') { if (e.prima) suona('peste') } else if (FATTO[e.t]) suona(FATTO[e.t])
    if (e.t === 'cade' && e.oro > 5) suona('oro')
  }
}
