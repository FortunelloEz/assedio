import { useEffect } from 'react'
import { Btn } from '../ui'
import { CASE, TERRE } from './regno'
import { MISURE } from './misure'
import { collegate, costruiti, pace, posti } from './motore'
import Carta from './Carta'
import Borgo, { Economia } from './Borgo'
import Battaglia from './Battaglia'
import Corte from './Corte'
import Consiglio from './Consiglio'
import Stemma from './Stemma'
import Testata from './Testata'
import Regole from './Regole'
import { guida } from './guida'

export default function Strada({ p, parte, extra, vai, fai, uid, esci, opzioni }) {
  const [pagina, val] = parte,
    id = /^\d+$/.test(val) ? Number(val) : -1,
    b = p.scontro
  const c = p.case[p.io],
    casa = CASE[p.io]
  const path = p.fine
    ? 'fine'
    : b
      ? (b.campo ? 'battaglia/' : 'scontro/') + b.id
      : p.evento
        ? 'consiglio/' + p.evento.id
        : ['mappa', 'borgo', 'casate', 'economia', 'stagione', 'regole'].includes(pagina)
          ? pagina + (id >= 0 && id < ({ mappa: 35, borgo: 16, casate: 4 }[pagina] ?? 0) ? '/' + id : '')
          : 'mappa'
  useEffect(() => {
    if (extra !== p.id + '/' + path) vai(path, true)
  }, [extra, path, p.id, vai])
  if (p.fine)
    return (
      <section className="cq-scheda cq-inizio">
        <Stemma n={p.fine.vincitori[0]} />
        <h1 className="as-h1">
          {p.fine.vincitori.includes(p.io) ? (p.fine.vincitori.length > 1 ? 'Corona condivisa' : 'Vittoria') : 'Sconfitta'}
        </h1>
        <h2>{p.fine.motivo}</h2>
        <p>
          {p.fine.vincitori.map((i) => CASE[i].nome).join(' e ')} · Stagione {p.turno}
        </p>
        {CASE.map((t) => (
          <p key={t.id}>
            {t.nome} · {p.case[t.id].punti} punti · {collegate(p, t.id).size} terre collegate
          </p>
        ))}
        <Btn onClick={esci}>Torna ai vessilli</Btn>
      </section>
    )
  const dritta = b || p.evento ? null : guida(p, pagina, id),
    segno = dritta?.segno,
    segna = (k) => (segno === k ? 'cq-segno' : undefined)
  if (b?.campo) return <Battaglia key={b.campo} {...{ p, uid, fai, opzioni }} />
  return (
    <>
      <Testata {...{ p, vai, fai, dritta }} />
      {b ? (
        <section className="cq-scheda">
          <h2>
            {b.h === p.io ? 'Assalta ' : 'Difendi '}
            {TERRE[b.a].nome}
          </h2>
          <p>
            {CASE[b.h].nome} da {TERRE[b.da].nome} · forza {b.att}
          </p>
          <p>
            {CASE[b.k]?.nome ?? 'Milizia locale'} · difesa {b.dif}
          </p>
          <p>
            {CASE[b.h].truppa} ·{' '}
            {
              [
                'Tirano sul comandante da lontano.',
                'Aprono ogni gruppo con una carica.',
                'I dardi perforano la difesa del comandante.',
                'Con almeno sei uomini schierano un ariete.',
              ][b.h]
            }
          </p>
          <p>Se deleghi, hai il {b.h === p.io ? b.prob : 100 - b.prob}% di probabilità di vincere.</p>
          <Btn onClick={() => fai({ tipo: 'inizia', id: b.id, campo: crypto.randomUUID() })}>Combatti sul tavolo</Btn>
          <button onClick={() => fai({ tipo: 'delega', id: b.id })}>Affida ai capitani</button>
        </section>
      ) : p.evento ? (
        <Consiglio {...{ p, fai }} />
      ) : (
        <>
          <div className="cq-centro" key={pagina}>
            {pagina === 'borgo' ? (
              <Borgo {...{ p, vai, fai, id, segno }} />
            ) : pagina === 'casate' ? (
              <Corte {...{ p, vai, fai, id }} />
            ) : pagina === 'economia' ? (
              <Economia {...{ p, fai }} />
            ) : pagina === 'stagione' ? (
              <section className="cq-scheda">
                <h2>Lascia la parola ai rivali</h2>
                <p>
                  Ordini inutilizzati · {p.ordini}. Il tuo borgo è difeso da {p.zone[casa.sede].n} uomini.
                </p>
                {TERRE[casa.sede].vie.map((i) => {
                  const { re, n } = p.zone[i]
                  if (p.turno < MISURE.tregua || re < 0 || re === p.io || n < 2 || pace(p, p.io, re)) return null
                  return (
                    <button key={i} onClick={() => vai('mappa/' + i)}>
                      {CASE[re].nome} può attaccarti da {TERRE[i].nome} · {n} uomini
                    </button>
                  )
                })}
                {p.turno < MISURE.tregua && <p>Le sedi non si possono assaltare fino alla stagione {MISURE.tregua}.</p>}
                {p.debito && (
                  <p>
                    Casa {CASE[p.debito.k].nome} tornerà per il debito alla stagione {p.debito.turno}.
                  </p>
                )}
                {p.turno >= MISURE.daStagione && p.zone[15].re >= 0 && (
                  <p>
                    La Città Vecchia è di Casa {CASE[p.zone[15].re].nome}.{' '}
                    {collegate(p, p.zone[15].re).has(15) ? 'Via aperta alla Corona.' : 'Collegamento interrotto.'}
                  </p>
                )}
                <Btn className={segna('concludi')} onClick={() => fai({ tipo: 'fine' })}>Concludi la stagione</Btn>
                <button onClick={() => vai('mappa')}>Torna alla carta</button>
              </section>
            ) : pagina === 'regole' ? (
              <Regole {...{ p, vai, fai }} />
            ) : (
              <Carta {...{ p, id, vai, fai, segno }} />
            )}
          </div>
          <nav className="cq-nav">
            {[
              ['mappa', 'Carta'],
              ['borgo', 'Borgo'],
              ['casate', 'Casate'],
              ['stagione', 'Fine turno'],
            ].map(([k, l]) => (
              <button key={k} className={segna(k)} aria-current={pagina === k ? 'page' : undefined} onClick={() => vai(k)}>
                {l}
                <small>
                  {k === 'stagione'
                    ? p.ordini + (p.ordini === 1 ? ' ordine' : ' ordini')
                    : k === 'casate'
                      ? c.punti + '/' + MISURE.corona + ' ♛'
                      : k === 'borgo'
                        ? costruiti(c) + '/' + posti(c)
                        : c.viste.length + '/35'}
                </small>
              </button>
            ))}
          </nav>
        </>
      )}
    </>
  )
}
