import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useSchermoAcceso } from '../schermo'
import { tipiPer } from '../dati/torri'
import { vietate } from '../motore/comandi'
import { salva } from '../motore/deposito'
import { musica } from '../musica'
import { Btn } from '../ui'
import Cima from './battaglia/Cima'
import Consiglio from './battaglia/Consiglio'
import Feudi from './battaglia/Feudi'
import Sosta from './battaglia/Sosta'
import Vassoio from './battaglia/Vassoio'
import { guida } from './battaglia/guida'
import { useGuerra } from './battaglia/useGuerra'

const LARGO = '(min-width: 600px) and (orientation: landscape)'
// Lo spazio del pannello più alto è riservato da subito, e se serve cresce soltanto: a ogni tocco la mappa resta ferma sotto il dito.
const riserva = () => (window.innerWidth <= 350 ? 252 : 242)
function useMargini(el) {
  const [m, setM] = useState(() => ({ sopra: 50, sotto: riserva(), destra: 0 }))
  useEffect(() => {
    let sotto = riserva(), larghezza = window.innerWidth
    const misura = () => {
      if (window.innerWidth !== larghezza) { larghezza = window.innerWidth; sotto = riserva() }
      const largo = window.matchMedia(LARGO).matches, basso = window.innerHeight <= 520
      if (!largo) sotto = Math.max(sotto, (el.current?.offsetHeight || 0) + 6)
      const n = largo
        ? { sopra: basso ? 26 : 0, sotto: 0, destra: basso ? 300 : 372 }
        : { sopra: 50, sotto, destra: 0 }
      setM(p => n.sotto === p.sotto && n.destra === p.destra && n.sopra === p.sopra ? p : n)
    }
    misura()
    const observer = new ResizeObserver(misura)
    if (el.current) observer.observe(el.current)
    window.addEventListener('resize', misura)
    return () => { observer.disconnect(); window.removeEventListener('resize', misura) }
  }, [el])
  return m
}

export default function Battaglia({ S, uid, opzioni, onOpzioni, onFine, onEsci, onDaCapo, foglio = '', onFoglio }) {
  const [parte, quale] = foglio.split('/'), aperto = S.feudi.length > 0 && ['feudi', 'esercito'].includes(parte)
  const [menu, setMenu] = useState(false), pannello = useRef(null), margini = useMargini(pannello), el = useRef(null)
  const g = useGuerra({ el, S, uid, opzioni, margini, coperto: menu || aperto, onFine, onFeudi: i => onFoglio(`feudi/${i}`) })
  const { v } = g, ultimo = useRef(g)
  useSchermoAcceso(!g.pausa && !menu && !aperto)
  useEffect(() => { ultimo.current = g })
  useEffect(() => { musica({ accesa: opzioni.musica, inGuerra: !v.campoVuoto && !v.esito }) }, [opzioni.musica, v.campoVuoto, v.esito])
  useEffect(() => () => musica({ accesa: false }), [])

  const tasti = useMemo(() => { const f = via => tipiPer(via).filter(t => !vietate(S).includes(t)); return { piazzola: f(false), strada: f(true) } }, [S])
  useEffect(() => {
    const f = e => {
      const q = ultimo.current
      if (e.target.closest?.('input, dialog, [role="dialog"]') || q.v.carta || document.querySelector('[role="dialog"]') || e.metaKey || e.ctrlKey || e.altKey) return
      if (e.key === ' ') { e.preventDefault(); q.setPausa(!q.pausa) }
      else if (e.key === 'Escape') { if (q.scelta) q.lascia(); else setMenu(true) }
      else if (e.key === 'Enter' && !e.target.closest?.('button')) q.chiama()
      else if (e.key === 'f' && S.feudi.length) q.apriFeudi()
      else if (e.key === 'c') q.setScelta({ tipo: 'capo' })
      else if (/^[1-6]$/.test(e.key) && tasti[q.scelta?.tipo]?.[e.key - 1]) { const t = tasti[q.scelta.tipo][e.key - 1]; if (q.bozza === t) q.costruisci(q.scelta.q ?? q.scelta.p, t); else q.setBozza(t) }
    }
    window.addEventListener('keydown', f)
    return () => window.removeEventListener('keydown', f)
  }, [tasti, S])
  const cambiaVel = useCallback(x => { ultimo.current.setVel(x); onOpzioni({ ...opzioni, vel: x }) }, [opzioni, onOpzioni])

  if (g.guasto) return (
    <main className="as as-pagina giochi-schermo"><div className="as-colonna as-guasto"><h1 className="as-h1">Il tavolo non si apre</h1><p className="as-nota">Il 3D non si avvia. Chiudi qualche scheda e riprova qui. I salvataggi restano in questo browser.</p><Btn onClick={onEsci}>Torna indietro</Btn></div></main>
  )
  const maltempo = v.breve[0]
  return (
    <main className="as as-guerra giochi-schermo" data-esito={v.esito || undefined} aria-label={`Assedio, ${S.mappa.nome}`}>
      <div ref={el} className={`as-scena ${v.mura / v.muraMax <= 0.34 ? 'as-ferita' : ''}`} />
      <Cima v={v} pausa={g.pausa} vel={g.vel} onPausa={g.setPausa} onVel={cambiaVel} onMenu={() => setMenu(true)} />
      <div className="as-avvisi" aria-live="polite">
        {g.detto && <div key={g.detto.k} className={`as-avviso as-avviso-${g.detto.tono}`} style={{ '--ms': `${g.detto.ms}ms` }}><b>{g.detto.titolo}</b>{g.detto.dice && <span>{g.detto.dice}</span>}</div>}
        {g.nota && <div key={g.nota.k} className="as-notina">{g.nota.testo}</div>}
        {!g.detto && maltempo && <div className="as-notina">{maltempo.tipo === 'nebbia' ? 'Nebbia' : 'Gelata'}, ancora {maltempo.t} s</div>}
        {g.pausa && !menu && !aperto && <div className="as-notina as-ferma">In pausa. Puoi costruire e dare ordini.</div>}
      </div>
      <Vassoio ref={pannello} S={S} g={g} consiglio={g.bozza ? null : guida(S, v, g.scelta, g.ordinato)} />
      {v.carta && <Consiglio carta={v.carta} oro={v.oro} ondata={v.ondata} onScegli={g.rispondi} onAltri={g.altriDoni} />}
      {aperto && !v.carta && !v.esito && <Feudi S={S} parte={parte} scelto={Number(quale) || 0} onParte={(k, i) => onFoglio(`${k}/${i}`, { replace: true })} onOpera={g.opera} onArmi={() => { if (g.richiama()) onFoglio('') }} onChiudi={() => onFoglio('')} />}
      {menu && <Sosta S={S} opzioni={opzioni} onOpzioni={onOpzioni} onRiprendi={() => setMenu(false)} onEsci={() => { salva(uid, S); onEsci() }} onDaCapo={onDaCapo} />}
    </main>
  )
}
