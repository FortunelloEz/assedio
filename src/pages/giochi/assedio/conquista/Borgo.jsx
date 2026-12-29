import { useState } from 'react'
import { Btn } from '../ui'
import Icona from '../icone'
import { segnoDi } from './opere'
import { CASE, ETA, RIS, OPERE, TORRI, costo } from './regno'
import { costruiti, ha, posti, raccolto, paga, etaCosto, torreCosto } from './motore'

export function Economia({ p, fai }) {
  const c = p.case[p.io],
    v = raccolto(p, p.io)
  const [da, fonte] = useState(0),
    [a, meta] = useState(1)
  const prezzo = ha(c, 9) ? 2 : 4
  const select = (titolo, n, cambia) => (
    <label>
      {titolo}{' '}
      <select value={n} onChange={(e) => cambia(+e.target.value)}>
        {RIS.map((r, i) => (
          <option value={i} key={r}>
            {r}
          </option>
        ))}
      </select>
    </label>
  )
  return (
    <section className="cq-scheda">
      <h2>Raccolto di fine stagione</h2>
      <p>Sposta gratuitamente un lavoratore dalla risorsa scelta.</p>
      {select('Preleva da', da, fonte)}
      {RIS.map((r, i) => (
        <div className="cq-riga" key={r}>
          <b>
            {r} {v[i] >= 0 ? '+' : ''}
            {v[i]}
          </b>
          <span>{c.braccia[i]} al lavoro</span>
          <button disabled={da === i || !c.braccia[da]} onClick={() => fai({ tipo: 'sposta', da, a: i })}>
            Sposta qui
          </button>
        </div>
      ))}
      <p>
        Ogni dieci soldati consumano un grano. In inverno ne servono altri due. Se manca cibo, ogni presidio perde un uomo
        salvo l’ultimo.
      </p>
      <h2>Mercato</h2>
      <div className="cq-riga">
        {select('Cedi ' + prezzo, da, fonte)}
        {select('Ottieni 2', a, meta)}
      </div>
      <Btn disabled={!p.ordini || da === a || c.r[da] < prezzo} onClick={() => fai({ tipo: 'scambio', da, a })}>
        Scambia · 1 ordine
      </Btn>
    </section>
  )
}

export default function Borgo({ p, id, vai, fai, segno }) {
  const h = p.io,
    c = p.case[h],
    casa = CASE[h],
    su = id >= 12,
    a = su ? id - 12 : id,
    liberi = posti(c) - costruiti(c)
  const nome = (i) => (i === 8 ? casa.opera : OPERE[i][0])
  const costruisci = (tipo, i) => {
    fai({ tipo, a, i })
    vai('borgo', true)
  }
  return (
    <>
      <div className={'cq-borgo cq-casa' + h + ' cq-eta' + c.eta}>
        <i className={'cq-vessillo cq-s' + h} />
        {c.lotti.map((i, j) => {
          if (i === null) return null
          const { n, ...dove } = segnoDi(h, i)
          return (
            <button key={i} className="cq-opera" style={dove} aria-label={nome(i)} onClick={() => vai('borgo/' + j)}>
              <Icona n={n} misura={15} />
            </button>
          )
        })}
        <h1 className="as-h1">
          {ETA[c.eta]} · {casa.nome}
        </h1>
      </div>
      <section className="cq-scheda">
        {id >= 0 && id < 16 ? (
          <>
            <div className="cq-riga">
              <h2>
                {su ? 'Piazzola ' + (a + 1) : c.lotti[a] === null ? 'Che cosa costruisci?' : 'Costruito'}
              </h2>
              <button onClick={() => vai('borgo')}>Indietro</button>
            </div>
            {su ? (
              <>
                <p>Le piazzole 1 e 3 coprono il ramo sinistro, 2 e 4 il destro.</p>
                {c.torri[a] !== null ? (
                  <h2>{TORRI[c.torri[a]]}</h2>
                ) : (
                  TORRI.map((t, i) => {
                    const v = torreCosto(h, i),
                      eta = [0, 1, 1, 2][i]
                    return (
                      <button
                        key={t}
                        disabled={!p.ordini || c.eta < eta || !paga(c, v)}
                        onClick={() => costruisci('torre', i)}
                      >
                        {t} · {c.eta < eta ? 'Da ' + ETA[eta] : costo(v)}
                      </button>
                    )
                  })
                )}
              </>
            ) : (
              OPERE.map(([, d, v], i) => {
                const pieno = c.lotti[a] !== null
                if (pieno ? c.lotti[a] !== i : ha(c, i)) return null
                return (
                  <button
                    key={i}
                    className={segno === 'opera' + i ? 'cq-segno' : undefined}
                    disabled={pieno || liberi < 1 || !p.ordini || !paga(c, v) || (i === 8 && !c.eta)}
                    onClick={() => costruisci('lotto', i)}
                  >
                    <strong>{nome(i)}</strong> · {i === 8 ? casa.dono : d}
                    {!pieno && (
                      <small>
                        {i === 8 && !c.eta ? 'Dal Castello · ' : ''}
                        {costo(v)}
                      </small>
                    )}
                  </button>
                )
              })
            )}
          </>
        ) : (
          <>
            <div className="cq-riga">
              <h2>Il tuo borgo</h2>
              <button onClick={() => vai('economia')}>Lavoro e scambi</button>
            </div>
            <div className="cq-lotti">
              {c.lotti.map((i, j) =>
                i === null && c.lotti.slice(0, j).filter((x) => x === null).length >= liberi ? null : (
                  <button
                    key={j}
                    className={segno === 'posto' && j === c.lotti.indexOf(null) ? 'cq-segno' : undefined}
                    onClick={() => vai('borgo/' + j)}
                  >
                    {i === null ? '+ Costruisci' : nome(i)}
                  </button>
                ),
              )}
            </div>
            <p>
              {liberi > 0
                ? 'Scegli bene: ' + (liberi === 1 ? 'resta un posto' : 'restano ' + liberi + ' posti') + '. Gli edifici non si demoliscono.'
                : c.eta < 2
                  ? 'Posti finiti. Passa a ' + ETA[c.eta + 1] + ' per averne altri due.'
                  : 'Il borgo è al completo.'}
            </p>
            {c.eta < 2 && (
              <Btn disabled={!p.ordini || !paga(c, etaCosto(c))} onClick={() => fai({ tipo: 'eta' })}>
                <span>
                  Passa a {ETA[c.eta + 1]}
                  <small>{costo(etaCosto(c))}</small>
                </span>
              </Btn>
            )}
            <h2>Torri sulle mura</h2>
            <div className="cq-griglia">
              {c.torri.map((t, i) => (
                <button key={i} onClick={() => vai('borgo/' + (12 + i))}>
                  {TORRI[t] ?? '+ Torre'} · {i % 2 ? 'destra' : 'sinistra'}
                </button>
              ))}
            </div>
            <Btn tono="legno" onClick={() => vai('mappa/' + casa.sede)}>
              Arruola e muovi
            </Btn>
          </>
        )}
      </section>
    </>
  )
}
