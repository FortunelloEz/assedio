import { useEffect, useRef, useState } from 'react'
import ChiudiPartita from '../../ChiudiPartita'
import Logo from '../arte/Logo'
import { MAPPA } from '../dati/mappe'
import Icona from '../icone'
import { costruisci, migliora } from '../motore/comandi'
import { nuova } from '../motore/stato'
import { musica } from '../musica'
import { ridotto } from '../opzioni'
import { STELLE_MAX, notteAperta, prossima, stelleTutte } from '../progressi'
import { creaScena } from '../scena/scena'
import { STILE_ANNULLA } from '../stile'
import { Btn } from '../ui'

const POSA = [['arcieri', 'a'], ['brina', 'b'], ['specchio', 'b'], ['mangano', 'a'], ['brina', 'a'], ['arcieri', 'b'], ['specchio', 'a'], ['mangano', 'b']]
/** Il tavolo apparecchiato: la prossima mappa, con le torri già in piedi. */
function vetrina(id) {
  const S = nuova({ mappa: id }), M = S.mappa
  S.mappa = { ...M, senza: null }; S.oro = 1e6
  POSA.forEach(([tipo, ramo], i) => { const t = costruisci(S, Math.floor((i + 0.5) / POSA.length * M.piazzole.length), tipo); if (t && i % 3 < 2) { migliora(S, t); migliora(S, t, ramo) } })
  S.ev.length = 0; S.mappa = M; S.soldati = []
  return S
}

export default function Ingresso({ partita, record, opzioni, onNav, onGioca, onAnnulla, onTornaHub }) {
  const el = useRef(null), [pronta, setPronta] = useState(false)
  const pross = prossima(record), mappa = partita?.mappa.id ?? pross?.id ?? 'porta', fermo = ridotto(opzioni)
  useEffect(() => {
    let vista, raf = 0, da = 0
    // Prima compare il titolo, poi si scolpisce il tavolo: su un telefono lento ci vuole un attimo.
    const id = setTimeout(() => {
      try {
        const S = vetrina(mappa)
        vista = creaScena(el.current, { mappa: MAPPA[mappa], S, modo: 'vetrina', ridotto: fermo })
        const giro = t => { const dt = da ? Math.min(0.1, (t - da) / 1000) : 0.016; da = t; if (!document.hidden) vista.disegna(S, fermo ? Math.min(dt, 0.0001) : dt); raf = requestAnimationFrame(giro) }
        for (let i = 0; i < 9; i++) vista.disegna(S, 0.1)
        raf = requestAnimationFrame(giro)
        setPronta(true)
      } catch { /* senza 3D resta il fondo dipinto, e il menu funziona lo stesso */ }
    }, 60)
    return () => { clearTimeout(id); cancelAnimationFrame(raf); vista?.smonta() }
  }, [mappa, fermo])
  useEffect(() => { musica({ accesa: opzioni.musica }); return () => musica({ accesa: false }) }, [opzioni.musica])

  const notte = notteAperta(record), primato = Math.max(record.as_notte ?? 0, record.as_notte2 ?? 0), onda = partita && (partita.ondata || 0)
  return (
    <main className="as as-ingresso giochi-schermo">
      <div ref={el} className={`as-vetrina ${pronta ? 'as-pronta' : ''}`} aria-hidden="true" />
      <div className="as-ingresso-velo" aria-hidden="true" />
      {onTornaHub && <button type="button" className="as-indietro as-ingresso-via" onClick={onTornaHub}><Icona n="indietro" misura={16} />Giochi</button>}
      <div className="as-ingresso-menu">
        <div className="as-insegna"><h1><Logo /></h1><p>Restiamo in piedi.</p></div>
        {partita ? (
          <>
            <Btn tono="rosso" className="as-largo as-grande" onClick={() => onNav('battaglia')}><span>Riprendi<small>{partita.mappa.nome}, {onda ? `ondata ${onda}` : 'prima dell’alba'}</small></span></Btn>
            <ChiudiPartita stile={STILE_ANNULLA} onChiudi={onAnnulla} />
          </>
        ) : <Btn tono="rosso" className="as-largo as-grande" onClick={() => onGioca(pross?.id)}><span>{pross ? 'Difendi' : 'Il regno è salvo'}<small>{pross ? pross.nome : 'Rigioca le mappe per le stelle'}</small></span></Btn>}
        <div className="as-due">
          <Btn tono="legno" onClick={() => onNav('campagna')}><span>La campagna<small><Icona n="stella" misura={12} /> {stelleTutte(record)} su {STELLE_MAX}</small></span></Btn>
          <Btn tono="legno" disabled={!notte} onClick={() => onNav('notte')}><span>Senza alba<small>{notte ? (primato ? `Record: ondata ${primato}` : 'Ondate senza fine') : 'Dopo Valdirovo'}</small></span></Btn>
        </div>
        <div className="as-due">
          <Btn onClick={() => onNav('villaggio')}><span>Villaggio vivo<small>Fai crescere il borgo in tempo reale</small></span></Btn>
          <Btn tono="legno" onClick={() => onNav('conquista')}><span>Conquista<small>Contendi la corona a turni</small></span></Btn>
        </div>
        <nav className="as-quattro" aria-label="Altro">
          {[['bestiario', 'libro', 'Bestiario'], ['giuramenti', 'sigillo', 'Giuramenti'], ['regole', 'chiede', 'Regole'], ['opzioni', 'ruota', 'Opzioni']].map(([p, i, t]) => <button key={p} type="button" onClick={() => onNav(p)}><Icona n={i} misura={21} />{t}</button>)}
        </nav>
      </div>
    </main>
  )
}
