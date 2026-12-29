import { useState } from 'react'
import ChiudiPartita from '../../ChiudiPartita'
import { STILE_ANNULLA } from '../stile'
import { Btn } from '../ui'
import { CASE } from './regno'
import { MISURE } from './misure'
import { descrivi } from './descrivi'
import Stemma from './Stemma'

export default function Ingresso({ p, scelta, inizia, apri, riprendi, annulla }) {
  const c = CASE[scelta]
  const [conferma, chiedi] = useState(false)
  return (
    <section className="cq-scheda cq-inizio">
      <h1 className="as-h1">Conquista</h1>
      <p>I tre ponti · Tu contro tre casate del telefono</p>
      {p && (
        <Btn onClick={riprendi}>
          <span>
            {p.fine ? 'Vedi il finale' : 'Riprendi'}
            <small>{descrivi(p)}</small>
          </span>
        </Btn>
      )}
      {p && !p.fine && <ChiudiPartita stile={STILE_ANNULLA} onChiudi={annulla} />}
      <div className="cq-bandiere">
        {CASE.map((t) => (
          <button
            key={t.id}
            aria-pressed={scelta === t.id}
            onClick={() => {
              chiedi(false)
              apri(t.id)
            }}
          >
            <Stemma n={t.id} />
            {t.nome}
          </button>
        ))}
      </div>
      {c ? (
        <>
          <h2>
            {c.truppa} · {c.opera}
          </h2>
          <p>{c.dono}</p>
          {p && !conferma ? (
            <Btn tono="rosso" onClick={() => chiedi(true)}>
              Nuova partita con {c.nome}
            </Btn>
          ) : (
            <>
              {p && <p>La nuova partita sostituirà quella di {CASE[p.io].nome} anche sull’account.</p>}
              <Btn onClick={() => inizia(c.id)}>{p ? 'Sostituisci la partita' : 'Alza il vessillo di ' + c.nome}</Btn>
              {p && <button onClick={() => chiedi(false)}>Annulla</button>}
            </>
          )}
        </>
      ) : (
        <h2>Scegli il tuo vessillo</h2>
      )}
      <p>
        Costruisci il borgo, esplora e conquista la Città Vecchia. Tieni aperta una strada fino a casa. Dal turno 12 guadagni
        un punto a stagione. Ne servono {MISURE.corona}.
      </p>
      <p>Tre ordini a stagione · Massimo 30 stagioni · Salvataggio automatico</p>
    </section>
  )
}
