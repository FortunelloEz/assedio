import { useCallback, useEffect, useRef, useState } from 'react'
import { costruisci, libera, manda, migliora, rispondi, sposta, altriDoni, spegni, vendi } from '../../motore/comandi'
import { TRAPPOLE } from '../../dati/trappole'
import { opera } from '../../motore/feudi'
import { richiama } from '../../motore/ospiti'
import { piazza } from '../../motore/trappole'
import { salva } from '../../motore/deposito'
import { LEVE, levaPronta, tiraLeva } from '../../motore/leve'
import { DT, chiama, passo } from '../../motore/passo'
import { minimoDi, raggioDi } from '../../motore/torri'
import { ridotto, vibra } from '../../opzioni'
import { creaScena } from '../../scena/scena'
import { racconta, suona } from '../../suoni'
import { avviso } from './avvisi'
import { istantanea } from './istantanea'
import { toccato } from './tocco'

const LENTO = 0.3, OGNI = 110, OGNI_SALVA = 3000, RALLENTA = 0.25, RALLENTA_MS = 900
// Fatti dopo i quali la partita si riscrive sul telefono.
const SALVA = new Set(['ondata', 'respinta', 'costruita', 'migliorata', 'venduta', 'vinta', 'persa', 'leva', 'ordine', 'opera', 'trappola', 'ospiti', 'legge'])

/** Tiene insieme motore, scena e pannelli. Il motore è la verità, `v` è la sua fotografia per lo schermo. */
export function useGuerra({ el, S, uid, opzioni, margini, coperto, onFine, onFeudi }) {
  const scena = useRef(null), stato = useRef({}), attesa = useRef(null)
  const [v, setV] = useState(() => istantanea(S))
  const [scelta, setScelta] = useState(null), [bozza, setBozza] = useState(null)
  const [pausa, setPausa] = useState(() => S.ondata > 0 && (!S.campoVuoto || S.conto !== null)), [vel, setVel] = useState(opzioni.vel)
  const [ordinato, setOrdinato] = useState(false)
  const [detto, setDetto] = useState(null), [guasto, setGuasto] = useState(false), [nota, setNota] = useState(null)

  const aggiorna = useCallback(() => setV(istantanea(S)), [S])
  const dici = useCallback(testo => setNota({ testo, k: performance.now() }), [])
  const lascia = useCallback(() => { setScelta(null); setBozza(null) }, [])

  useEffect(() => { stato.current = { ...stato.current, scelta, bozza, ordinato, pausa: pausa || coperto, vel, opzioni, onFine, onFeudi } })
  useEffect(() => { if (!nota) return undefined; const id = setTimeout(() => setNota(null), 2200); return () => clearTimeout(id) }, [nota])
  useEffect(() => {
    if (!detto) return undefined
    const id = setTimeout(() => setDetto(null), detto.ms)
    return () => clearTimeout(id)
  }, [detto])

  const tiraLaLeva = useCallback(i => {
    const l = S.leve[i]
    if (l.muta > 0) { const r = libera(S, l); if (r.ok) { vibra(stato.current.opzioni, 12); aggiorna() } else suona('no'); dici(r.dice); return }
    if (!levaPronta(l)) { suona('no'); dici(`Pronta fra ${Math.ceil(l.pronta)} secondi`); return }
    if (tiraLeva(S, i)) { vibra(stato.current.opzioni, 30); aggiorna() } else { suona('no'); dici(LEVE[l.tipo].vuota) }
  }, [S, aggiorna, dici])

  const tocca = useCallback((punto, px) => {
    const { scelta: s, opzioni: o } = stato.current
    if (S.esito || S.carta) return
    const t = toccato(S, scena.current, px, punto)
    if (s?.tipo === 'capo') {
      if (manda(S, punto.x, punto.y)) { setOrdinato(true); vibra(o, 12); lascia(); aggiorna() }
      else { suona('no'); dici('Tocca un punto della strada') }
      return
    }
    if (t?.tipo === 'torre') { const w = S.torri.find(q => q.id === t.id); if (spegni(S, w)) { vibra(o, 15); aggiorna(); return } }
    if (s?.tipo === 'raduno') { const w = S.torri.find(q => q.id === s.id); if (w && sposta(S, w, punto.x, punto.y)) { vibra(o, 12); setScelta({ tipo: 'torre', id: s.id }); aggiorna() } else { suona('no'); dici('Lì non si può: serve un tratto di strada libero') } return }
    if (!t || (t.tipo === 'strada' && s)) { lascia(); return }
    if (t.tipo === 'leva') { tiraLaLeva(t.i); return }
    if (t.tipo === 'feudo') { suona('tocco'); lascia(); stato.current.onFeudi(t.i); return }
    suona('tocco'); vibra(o, 8); setBozza(null)
    setScelta(t.tipo === 'torre' ? { tipo: 'torre', id: t.id } : t.tipo === 'capo' ? { tipo: 'capo' } : t.tipo === 'nemico' ? { tipo: 'nemico', di: t.di, strada: t.strada } : t.tipo === 'strada' ? { tipo: 'strada', q: t.q } : { tipo: 'piazzola', p: t.p })
  }, [S, aggiorna, dici, lascia, tiraLaLeva])

  useEffect(() => {
    let vista, raf = 0, da = 0, salvata = 0, acc = 0, ultimo = 0, finita = false, peso = 0, fino = 0, piano = 0
    try { vista = creaScena(el.current, { mappa: S.mappa, S, ridotto: ridotto(stato.current.opzioni), suTocco: p => tocca(p, { x: p.px, y: p.py }) }) } catch { const id = setTimeout(() => setGuasto(true), 0); return () => clearTimeout(id) }
    scena.current = vista
    if (stato.current.margini) vista.misura(stato.current.margini)
    if (S.ondata === 0 && !S.torri.length && !ridotto(stato.current.opzioni)) vista.apri(1.65)
    if (import.meta.env.DEV) window.__assedio = { S, vista }
    const ascolta = ev => {
      racconta(ev); vista.fatti(ev)
      for (const e of ev) {
        const a = avviso(e, S)
        if (a && (a.peso >= peso || performance.now() > fino)) { peso = a.peso; fino = performance.now() + a.ms; setDetto({ ...a, k: performance.now() }) }
        if (e.t === 'cade' && e.boss && !ridotto(stato.current.opzioni)) piano = performance.now() + RALLENTA_MS
        if (e.t === 'muro') vibra(stato.current.opzioni, [40, 40, 60])
      }
      if (ev.some(e => SALVA.has(e.t))) salva(uid, S)
    }
    const giro = t => {
      raf = requestAnimationFrame(giro)
      // Quando cade un capo il tempo rallenta un attimo, anche se con lui finisce la battaglia.
      const dt = (da ? Math.min(0.1, (t - da) / 1000) : 0) * (t < piano ? RALLENTA : 1)
      da = t
      const c = stato.current, fermo = c.pausa || document.hidden || !!document.querySelector('dialog[open]')
      if (!fermo && !S.esito) {
        // Con un pannello aperto il tempo quasi si ferma: si sceglie con calma, ma la guerra non sparisce.
        // Fra un'ondata e l'altra il conto non accelera mai.
        acc += dt * (S.campoVuoto ? 1 : c.vel) * (c.scelta ? LENTO : 1)
        for (let i = 0; acc >= DT && i < 12; i++) { vista.segna(S); passo(S, DT); acc -= DT }
        if (acc > DT * 2) acc = 0
      }
      if (!fermo && !S.esito && !S.campoVuoto && t - salvata > OGNI_SALVA) { salvata = t; salva(uid, S) }
      if (S.ev.length) ascolta(S.ev.splice(0))
      // Fuori gioco l'animazione segue la velocità, in pausa le miniature restano a mezz'aria.
      vista.disegna(S, fermo ? 0 : dt * (S.esito ? 0.6 : 1), { invita: S.campoVuoto && !c.scelta, guidaCapo: !c.ordinato && !c.scelta && S.mappa.id === 'sentiero' && S.modo !== 'ferro' && S.ondata === 1 && !S.campoVuoto, avanzo: Math.min(DT, acc) })
      if (t - ultimo > OGNI) { ultimo = t; setV(istantanea(S)) }
      if (S.esito && !finita) { finita = true; attesa.current = setTimeout(() => stato.current.onFine(), S.esito === 'vinta' ? 2600 : 2200) }
    }
    raf = requestAnimationFrame(giro)
    return () => { cancelAnimationFrame(raf); clearTimeout(attesa.current); vista.smonta(); scena.current = null; if (import.meta.env.DEV) delete window.__assedio }
  }, [el, S, uid, tocca])

  // Una telefonata o lo schermo spento: si salva dov'è, e al ritorno aspetta un dito.
  useEffect(() => {
    const f = () => { if (!document.hidden || S.esito || !S.ondata) return; salva(uid, S); setPausa(true) }
    document.addEventListener('visibilitychange', f)
    return () => document.removeEventListener('visibilitychange', f)
  }, [S, uid])

  useEffect(() => { stato.current.margini = margini; scena.current?.misura(margini) }, [margini])

  // Il cerchio sul terreno dice fin dove arriva la torre, o quella che si sta per costruire.
  useEffect(() => {
    const V = scena.current
    if (!V) return
    if (scelta?.tipo === 'piazzola') {
      const [, , alta] = S.mappa.piazzole[scelta.p], finta = bozza && { tipo: bozza, liv: 1, ramo: null, alta: alta === 'alta' }
      V.scegli({ p: scelta.p, tipo: bozza, minimo: finta ? minimoDi(S, finta) : 0, raggio: finta ? raggioDi(S, finta) : 0 })
    } else if (scelta?.tipo === 'strada') V.scegli({ via: scelta.q, raggio: TRAPPOLE[bozza] ? TRAPPOLE[bozza].area ?? 0.45 : bozza ? raggioDi(S, { tipo: bozza, liv: 1, ramo: null }) : 0 })
    else if (scelta?.tipo === 'torre' || scelta?.tipo === 'raduno') {
      const t = S.torri.find(q => q.id === scelta.id)
      if (t) V.scegli({ p: t.p, via: t.strada ? t : null, raggio: raggioDi(S, bozza ? { ...t, ...bozza } : t), colore: bozza ? '#7dffb0' : undefined }); else V.scegli()
    } else V.scegli({ comanda: scelta?.tipo === 'capo' })
  }, [scelta, bozza, S, v.torri.length])

  const accessi = v.campoVuoto && (!scelta || scelta.tipo === 'piazzola') ? v.prossime.filter(g => g.tipo !== 'stormo').map(g => g.strada) : []
  const via = scelta?.tipo === 'nemico' ? scelta.strada : [...new Set([v.voli, ...accessi])].join(' ')
  useEffect(() => { scena.current?.rotte(via.split(' ').filter(Boolean)) }, [via])

  const fai = useCallback((f, bene) => { const ok = f(); if (ok) { bene?.(ok); aggiorna() } else suona('no'); return ok }, [aggiorna])
  return {
    v, scelta, bozza, pausa, vel, detto, guasto, nota, ordinato,
    setBozza, setPausa, setVel, setScelta, lascia, tiraLaLeva,
    chiama: useCallback(() => fai(() => chiama(S), lascia), [S, fai, lascia]),
    costruisci: useCallback((p, tipo) => fai(() => costruisci(S, p, tipo), lascia), [S, fai, lascia]),
    migliora: useCallback((id, ramo) => fai(() => migliora(S, S.torri.find(t => t.id === id), ramo), lascia), [S, fai, lascia]),
    piazza: useCallback((q, tipo) => fai(() => piazza(S, q, tipo), lascia), [S, fai, lascia]),
    opera: useCallback((k, i) => fai(() => opera(S, k, i)), [S, fai]),
    richiama: useCallback(() => fai(() => richiama(S), lascia), [S, fai, lascia]),
    apriFeudi: useCallback((i = 0) => { lascia(); stato.current.onFeudi(i) }, [lascia]),
    vendi: useCallback(id => fai(() => vendi(S, S.torri.find(t => t.id === id)), lascia), [S, fai, lascia]),
    mira: useCallback((id, m) => fai(() => { S.torri.find(t => t.id === id).mira = m; return true }), [S, fai]),
    rispondi: useCallback(i => { const r = rispondi(S, i); if (r === false) suona('no'); else { suona('carta'); if (r) dici(r); salva(uid, S); aggiorna() } return r }, [S, uid, aggiorna, dici]),
    altriDoni: useCallback(() => { altriDoni(S); suona('carta'); aggiorna() }, [S, aggiorna]),
  }
}
