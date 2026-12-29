import { CASE, RIS, stagione } from './regno'

export default function Testata({ p, vai, fai, dritta }) {
  const c = p.case[p.io],
    fermo = !!p.scontro || !!p.evento
  return (
    <div className="cq-stato">
      <div className="cq-riga cq-turno">
        <strong>
          {CASE[p.io].nome} · {stagione(p.turno)} {p.turno}/30
        </strong>
        <span className="cq-ordini" role="img" aria-label={'Ordini rimasti: ' + p.ordini + ' su 3'}>
          {[0, 1, 2].map((i) => (
            <i key={i} className={i < p.ordini ? 'cq-pieno' : ''} />
          ))}
        </span>
        <button disabled={fermo} onClick={() => vai('regole')}>
          Regole
        </button>
      </div>
      <button className="cq-risorse" disabled={fermo} onClick={() => vai('economia')}>
        {RIS.map((r, i) => (
          <span key={r}>
            {r} <b>{c.r[i]}</b>
          </span>
        ))}
      </button>
      {dritta && (
        <div className="cq-dritta">
          <button onClick={() => dritta.vai && vai(dritta.vai)} aria-live="polite">
            {dritta.testo}
          </button>
          <button aria-label="Nascondi i suggerimenti" onClick={() => fai({ tipo: 'guida', attiva: false })}>
            ×
          </button>
        </div>
      )}
    </div>
  )
}
