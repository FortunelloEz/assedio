import { Btn } from '../ui'
import { CASE, RIS, EVENTI } from './regno'
import { paga } from './motore'

export default function Consiglio({ p, fai }) {
  const { id, k } = p.evento,
    [titolo, testo, ...opzioni] = EVENTI[id]
  return (
    <section className="cq-scheda">
      <h2>{titolo}</h2>
      <p>
        {testo} {id >= 5 && 'Casa ' + CASE[k].nome}
      </p>
      {opzioni.map(([nome, ...v], i) => (
        <Btn
          key={i}
          disabled={
            !paga(
              p.case[p.io],
              v.slice(0, 4).map((n) => -n),
            )
          }
          onClick={() => fai({ tipo: 'evento', i })}
        >
          <span>
            {nome}
            <small>
              {v
                .map((n, j) => (n ? (n > 0 ? '+' : '') + n + ' ' + (RIS[j] ?? 'uomini') : ''))
                .filter(Boolean)
                .join(' · ')}
            </small>
          </span>
        </Btn>
      ))}
    </section>
  )
}
