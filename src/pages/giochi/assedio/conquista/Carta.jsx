import { useLayoutEffect, useRef, useState } from 'react'
import { Btn } from '../ui'
import { CASE, TERRE, RIS, costo } from './regno'
import { MISURE } from './misure'
import { novita, racconto } from './guida'
import { confine, forze, protetta, leva, pace, paga, partenze, rinforzi } from './motore'

function Marcia({ p, id, fai, segno }) {
  const vie = partenze(p, p.io, id)
  const [fonte, setFonte] = useState(null),
    [quanti, setQuanti] = useState(0)
  const da = vie.includes(fonte) ? fonte : vie[0]
  if (da === undefined) return <p>Serve un presidio vicino con almeno due uomini che non si sia già mosso.</p>
  const max = p.zone[da].n - 1,
    n = Math.min(quanti || Math.ceil(max * 0.75), max)
  const f = forze(p, da, id, n),
    amica = p.zone[id].re === p.io
  return (
    <div className="cq-piano">
      <Btn className={segno === 'marcia' ? 'cq-segno' : ''} disabled={!p.ordini} onClick={() => fai({ tipo: 'marcia', da, a: id, n })}>
        <span>
          {amica ? 'Manda ' + n + ' di rinforzo' : 'Attacca con ' + n}
          {!amica && <small>{f.prob}% di vincere</small>}
        </span>
      </Btn>
      <label>
        Da{' '}
        <select
          value={da}
          onChange={(e) => {
            setFonte(+e.target.value)
            setQuanti(0)
          }}
        >
          {vie.map((i) => (
            <option key={i} value={i}>
              {TERRE[i].nome} · {p.zone[i].n}
            </option>
          ))}
        </select>
      </label>
      <label className="cq-riga">
        In marcia {n}
        <input
          aria-label="Uomini in marcia"
          type="range"
          min="1"
          max={max}
          value={n}
          onChange={(e) => setQuanti(+e.target.value)}
        />
        Restano {max + 1 - n}
      </label>
      {!amica && (
        <p>
          Forza {f.att} contro {f.dif}
        </p>
      )}
    </div>
  )
}
function Terra({ p, id, vai, fai, segno }) {
  const t = TERRE[id],
    z = p.zone[id],
    c = p.case[p.io],
    mia = z.re === p.io,
    nota = c.viste.includes(id)
  return (
    <section className="cq-scheda">
      <div className="cq-riga">
        <h2>{nota ? t.nome : 'Terra inesplorata'}</h2>
        <button onClick={() => vai('mappa')}>Chiudi</button>
      </div>
      {nota ? (
        <>
          <p>
            {CASE[z.re]?.nome ?? 'Indipendente'} · {z.n} uomini · +1 {RIS[z.ris].toLowerCase()}
          </p>
          {id === 15 && <p>Dal turno 12 vale un punto per stagione se collegata al borgo.</p>}
          {mia && (
            <div className="cq-riga">
              <Btn disabled={!p.ordini || !paga(c, leva(p.io))} onClick={() => fai({ tipo: 'leva', a: id })}>
                Arruola +{rinforzi(c)}
              </Btn>
              <span>{costo(leva(p.io))}</span>
            </div>
          )}
          {t.casa === p.io && <button onClick={() => vai('borgo')}>Costruisci nel borgo</button>}
          {pace(p, p.io, z.re) ? (
            <p>Tregua fino alla stagione {p.patti[p.io][z.re]} inclusa.</p>
          ) : (
            confine(p, p.io, id) &&
            (!mia && protetta(p, id) ? (
              <p>Le sedi non si possono assaltare prima della stagione {MISURE.tregua}.</p>
            ) : (
              <Marcia {...{ p, id, fai, segno }} />
            ))
          )}
          {!mia && !confine(p, p.io, id) && <p>Per attaccare devi possedere una terra confinante.</p>}
        </>
      ) : confine(p, p.io, id) ? (
        <Btn disabled={!p.ordini} onClick={() => fai({ tipo: 'esplora', a: id })}>
          Esplora i dintorni · +2 risorse
        </Btn>
      ) : (
        <p>Avanza fino al confine per esplorare.</p>
      )}
      <div className="cq-vie">
        {t.vie.map((i) => (
          <button key={i} onClick={() => vai('mappa/' + i)}>
            {c.viste.includes(i) ? TERRE[i].nome : 'Nebbia'}
          </button>
        ))}
      </div>
    </section>
  )
}

export default function Carta({ p, id, vai, fai, segno }) {
  const [zoom, setZoom] = useState(1),
    el = useRef(null),
    dita = useRef(null)
  function pizzica(e) {
    if (e.touches.length !== 2) {
      dita.current = null
      return
    }
    const [a, b] = e.touches
    const distanza = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY)
    if (!dita.current) {
      const box = el.current,
        r = box.getBoundingClientRect()
      const x = (a.clientX + b.clientX) / 2 - r.left,
        y = (a.clientY + b.clientY) / 2 - r.top
      dita.current = {
        distanza,
        zoom,
        x,
        y,
        u: (box.scrollLeft + x) / box.scrollWidth,
        v: (box.scrollTop + y) / box.scrollHeight,
      }
    } else setZoom(Math.max(1, Math.min(2.5, (dita.current.zoom * distanza) / Math.max(1, dita.current.distanza))))
  }
  const c = p.case[p.io],
    vista = (i) => c.viste.includes(i),
    scelta = TERRE[id],
    nuove = new Set(novita(p).map((x) => x.a))
  useLayoutEffect(() => {
    const box = el.current,
      t = scelta ?? TERRE[CASE[p.io].sede]
    const gesto = dita.current
    if (gesto) {
      box.scrollLeft = gesto.u * box.scrollWidth - gesto.x
      box.scrollTop = gesto.v * box.scrollHeight - gesto.y
      return
    }
    box.scrollLeft = (box.scrollWidth * t.x) / 100 - box.clientWidth / 2
    box.scrollTop = (box.scrollHeight * t.y) / 100 - box.clientHeight / 2
  }, [scelta, zoom, p.io])
  return (
    <>
      <div className={'cq-mappa cq-stagione' + (p.turno % 4) + (scelta ? ' cq-selezione' : '')}>
        <div className="cq-scroll" ref={el} onTouchStart={pizzica} onTouchMove={pizzica} onTouchEnd={pizzica}>
          <div className="cq-carta" style={{ '--scala': zoom }}>
            <svg viewBox="0 0 100 150" aria-hidden="true">
              <defs>
                <mask id="cq-nebbia">
                  <rect width="100" height="150" fill="white" />
                  {TERRE.filter((t) => vista(t.id)).map((t) => (
                    <circle key={t.id} cx={t.x} cy={t.y * 1.5} r="13" fill="black" />
                  ))}
                </mask>
              </defs>
              <rect width="100" height="150" fill="#c7ac76" opacity=".8" mask="url(#cq-nebbia)" />
              {TERRE.flatMap((t) =>
                t.vie
                  .filter((i) => i > t.id && (vista(t.id) || vista(i)))
                  .map((i) => (
                    <line
                      key={t.id + '-' + i}
                      x1={t.x}
                      y1={t.y * 1.5}
                      x2={TERRE[i].x}
                      y2={TERRE[i].y * 1.5}
                      stroke={i === id || t.id === id ? '#ffe481' : '#382014'}
                      strokeWidth={i === id || t.id === id ? 1 : 0.55}
                      strokeDasharray="1.2 .7"
                    />
                  )),
              )}
            </svg>
            {TERRE.map((t) => {
              const i = t.id,
                z = p.zone[i],
                nota = vista(i),
                vicina = confine(p, p.io, i)
              if (!nota && !vicina && i !== 15) return null
              return (
                <button
                  key={i}
                  className={'cq-pedina' + (segno === 'terra' + i ? ' cq-segno' : '') + (nuove.has(i) ? ' cq-nuova' : '')}
                  aria-label={
                    nota
                      ? t.nome + ', ' + (CASE[z.re]?.nome ?? 'libera') + ', ' + z.n
                      : 'Esplora ' + (i === 15 ? 'Città Vecchia' : 'terra ' + i)
                  }
                  aria-pressed={i === id}
                  style={{ left: t.x + '%', top: t.y + '%', '--casa': nota ? (CASE[z.re]?.colore ?? '#443625') : '#785e39' }}
                  onClick={() => vai('mappa/' + i)}
                >
                  <b>{i === 15 ? '♛' : nota ? z.n : '?'}</b>
                  {nota && z.re >= 0 && <i className={'cq-sigillo cq-s' + z.re} />}
                  {((t.casa >= 0 && nota) || i === 15) && <small>{t.nome}</small>}
                </button>
              )
            })}
          </div>
        </div>
        <div className="cq-zoom">
          <button onClick={() => setZoom(zoom === 1 ? 1.65 : 1)}>{zoom === 1 ? 'Zoom +' : 'Zoom −'}</button>
          <button onClick={() => vai('mappa/' + CASE[p.io].sede)}>Sede</button>
        </div>
      </div>
      {scelta ? (
        <Terra key={id} {...{ p, id, fai, vai, segno }} />
      ) : (
        <div className="cq-scheda">
          <p>{racconto(p) || p.diario[0]}</p>
        </div>
      )}
    </>
  )
}
