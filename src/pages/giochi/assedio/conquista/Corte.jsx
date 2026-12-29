import { Btn } from '../ui'
import { CASE } from './regno'
import { MISURE } from './misure'
import { collegate, pace } from './motore'
import Stemma from './Stemma'

export default function Corte({ p, fai, vai, id }) {
  const c = p.case[p.io]
  return (
    <section className="cq-scheda">
      <h2>La corsa alla Corona</h2>
      {CASE.map((t) => {
        const k = t.id,
          altro = p.case[k],
          tregua = pace(p, p.io, k)
        return (
          <div key={k}>
            <button className="cq-riga" onClick={() => vai('casate/' + k)}>
              <Stemma n={k} />
              <b>{t.nome}</b>
              <span>{altro.fuori ? 'Caduta' : altro.punti + ' / ' + MISURE.corona + ' ♛'}</span>
            </button>
            {id === k && (
              <>
                <p>
                  {t.truppa} · {t.dono}
                </p>
                {k !== p.io && !altro.fuori && (
                  <Btn disabled={tregua || !p.ordini || c.r[3] < 7} onClick={() => fai({ tipo: 'pace', a: k })}>
                    {tregua ? 'Pace fino alla stagione ' + p.patti[p.io][k] : 'Tregua per 3 stagioni · 7 oro'}
                  </Btn>
                )}
              </>
            )}
          </div>
        )
      })}
      <p>
        {collegate(p, p.io).has(15)
          ? 'Hai una via aperta verso la Corona.'
          : 'Per segnare devi collegare il borgo alla città con terre tue.'}
      </p>
      <h2>Cronache</h2>
      {p.diario.map((d, i) => (
        <p key={i}>{d}</p>
      ))}
    </section>
  )
}
