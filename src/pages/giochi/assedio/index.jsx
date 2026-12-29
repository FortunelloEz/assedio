import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import '@fontsource-variable/grenze-gotisch'
import '@fontsource/grenze/400.css'
import '@fontsource/grenze/600.css'
import '@fontsource/grenze/700.css'
import './assedio.css'
import { MAPPA } from './dati/mappe'
import { butta, iniziata, leggi, ricetta, riprova } from './motore/deposito'
import { nuova, stelle } from './motore/stato'
import { leggiOpzioni, scriviOpzioni } from './opzioni'
import { aperta, guadagni, notteAperta } from './progressi'
import { accendi } from './suoni'
import Battaglia from './schermate/Battaglia'
import Bestiario from './schermate/Bestiario'
import Campagna from './schermate/Campagna'
import Fine from './schermate/Fine'
import Ingresso from './schermate/Ingresso'
import Mappa from './schermate/Mappa'
import Notte from './schermate/Notte'
import { Giuramenti, Opzioni, Regole } from './schermate/Pagine'

const Conquista = lazy(() => import('./conquista/Conquista'))
const Villaggio = lazy(() => import('./villaggio/VillaggioApp'))
const SUBITO = { replace: true }
export default function Assedio({ utente, schermo = '', extra = '', record = {}, onRecord, onNav, onTornaHub }) {
  const uid = utente?.id
  const [S, setS] = useState(() => leggi(uid)?.S ?? null)
  const [opzioni, setOpzioni] = useState(leggiOpzioni)
  useEffect(() => { accendi(opzioni.suoni); scriviOpzioni(opzioni) }, [opzioni])
  useEffect(() => { window.scrollTo(0, 0) }, [schermo, extra])

  const viva = S && !S.esito ? S : null, partita = viva && iniziata(viva) ? viva : null
  const M = schermo === 'campagna' && extra ? MAPPA[extra] : null
  // Indirizzi che adesso non hanno niente da mostrare: si torna al posto più vicino.
  const altrove = schermo === 'battaglia' && !viva ? (S ? 'fine' : '') : schermo === 'fine' && !S?.esito ? '' : schermo === 'notte' && !notteAperta(record) ? '' : M === undefined || (M && (M.notte || !aperta(record, M.id))) ? 'campagna' : null
  useEffect(() => { if (altrove !== null) onNav(altrove, SUBITO) }, [altrove, onNav])

  const inizia = useCallback((r, opts) => { butta(uid); setS(nuova({ ...r, seme: (Date.now() % 1e9) + 1 })); onNav('battaglia', opts) }, [uid, onNav])
  const finita = useCallback(() => { for (const [k, v] of guadagni(S, stelle(S))) if (v > 0) onRecord?.(k, v); butta(uid); onNav('fine', SUBITO) }, [S, uid, onRecord, onNav])
  if (altrove !== null) return <main className="as as-pagina giochi-schermo" />

  const comuni = { record, onNav }
  if (schermo === 'villaggio') return <Suspense fallback={<main className="as">Apro il borgo…</main>}><Villaggio key={uid} uid={uid} extra={extra} onNav={onNav} opzioni={opzioni} /></Suspense>
  if (schermo === 'conquista') return <Suspense fallback={<main className="as">Apro il regno…</main>}><Conquista key={uid} uid={uid} extra={extra} onNav={onNav} opzioni={opzioni} /></Suspense>
  if (schermo === 'battaglia') return <Battaglia key={`${S.mappa.id}${S.seme}${S.conti.riprese}`} S={S} uid={uid} opzioni={opzioni} onOpzioni={setOpzioni} onFine={finita} onEsci={() => onNav('')} onDaCapo={() => inizia(ricetta(S), SUBITO)} foglio={extra} onFoglio={(f, o) => onNav(f ? `battaglia/${f}` : 'battaglia', f ? o : SUBITO)} />
  if (schermo === 'fine') return <Fine S={S} {...comuni} onRiprova={n => { setS(riprova(S, n)); onNav('battaglia', SUBITO) }} onDaCapo={() => inizia(ricetta(S), SUBITO)} />
  if (M) return <Mappa key={M.id} M={M} record={record} partita={partita} onIndietro={() => onNav('campagna')} onInizia={inizia} onRiprendi={() => onNav('battaglia')} />
  if (schermo === 'campagna') return <Campagna {...comuni} />
  if (schermo === 'notte') return <Notte record={record} partita={partita} onIndietro={() => onNav('')} onInizia={inizia} onRiprendi={() => onNav('battaglia')} />
  if (schermo === 'bestiario') return <Bestiario {...comuni} />
  if (schermo === 'giuramenti') return <Giuramenti {...comuni} />
  if (schermo === 'regole') return <Regole onNav={onNav} />
  if (schermo === 'opzioni') return <Opzioni opzioni={opzioni} onOpzioni={setOpzioni} onNav={onNav} />
  return <Ingresso partita={partita} opzioni={opzioni} {...comuni} onGioca={id => onNav(id ? `campagna/${id}` : 'campagna')} onAnnulla={() => { butta(uid); setS(null) }} onTornaHub={onTornaHub} />
}
