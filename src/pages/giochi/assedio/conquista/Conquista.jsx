import { useEffect, useSyncExternalStore } from 'react'
import { archivio } from './archivio'
import { azione, crea } from './motore'
import { descrivi } from './descrivi'
import Ingresso from './Ingresso'
import Strada from './Strada'
import './conquista.css'
import './luoghi.css'
import './guida.css'

export default function Conquista({ uid, extra, onNav, opzioni }) {
  const db = archivio(uid),
    stato = useSyncExternalStore(db.ascolta, db.leggi),
    { conflitto } = stato,
    p = stato.p?.annullata ? undefined : stato.p
  const [primo, ...parte] = extra.split('/')
  const apri = (s = '', replace = false) => onNav('conquista' + (s ? '/' + s : ''), { replace })
  const vai = (s, r) => apri(p.id + '/' + s, r)
  useEffect(() => {
    db.sincronizza()
    window.addEventListener('online', db.sincronizza)
    return () => window.removeEventListener('online', db.sincronizza)
  }, [db])
  function fai(o) {
    if (db.leggi().p !== p) return
    const nuovo = azione(p, o)
    if (nuovo !== p) {
      db.salva(nuovo)
      if (o.tipo === 'fine' || o.tipo === 'evento' || (p.scontro && !nuovo.scontro)) vai('mappa', true)
    }
  }
  const iniziale = !primo || primo === 'nuova' || !p
  return (
    <main className="as as-pagina giochi-schermo cq">
      <div className="cq-contenuto">
        <header className="cq-riga">
          <button onClick={() => (iniziale ? onNav('') : apri())}>‹ {iniziale ? 'Assedio' : 'Vessilli'}</button>
          <button disabled={!uid || !!conflitto} onClick={db.sincronizza} role="status">
            {stato.stato}
          </button>
        </header>
        {stato.blocco || !stato.pronto ? (
          <p>{stato.stato}</p>
        ) : conflitto ? (
          <section className="cq-scheda">
            <h2>Le partite sono diverse</h2>
            <p>Scegli quale conservare. L’altra verrà sostituita.</p>
            <button onClick={() => db.scegli(true)}>Dispositivo · {descrivi(stato.p)}</button>
            <button onClick={() => db.scegli(false)}>Account · {descrivi(conflitto.partita)}</button>
          </section>
        ) : iniziale ? (
          <Ingresso
            p={p}
            scelta={primo === 'nuova' ? Number(parte[0]) : -1}
            apri={(i) => apri('nuova/' + i)}
            annulla={() => {
              db.annulla()
              apri('', true)
            }}
            riprendi={() => vai('mappa')}
            inizia={(io) => {
              const nuovo = crea(io, crypto.getRandomValues(new Uint32Array(1))[0], crypto.randomUUID(), stato.p?.guida !== false)
              db.salva(nuovo)
              apri(nuovo.id + '/mappa', true)
            }}
          />
        ) : (
          <Strada {...{ p, parte: primo === p.id ? parte : [], extra, vai, fai, uid, opzioni }} esci={() => apri()} />
        )}
      </div>
    </main>
  )
}
