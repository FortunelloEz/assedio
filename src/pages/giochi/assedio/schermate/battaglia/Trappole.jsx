import Icona from '../../icone'
import { MASSIMO_TRAPPOLE, TRAPPOLE } from '../../dati/trappole'
import { costoTrappola, percheTrappola } from '../../motore/trappole'
import { Ritratto } from '../../ui'

const PERCHE = { oro: 'Mancano monete', massimo: `Al massimo ${MASSIMO_TRAPPOLE}`, occupata: 'Qui ce n’è già una' }
/** Stesso patto delle torri: un tocco per leggere, il secondo per piazzare. */
export default function Trappole({ S, g, onIndietro }) {
  const { bozza, scelta } = g, T = TRAPPOLE[bozza]
  return (
    <div className="as-costruire">
      <header className="as-riga">
        <p className="as-cosa"><b>{T ? T.nome : 'Trappole'}</b> {T ? <>{T.fa}. <em>{T.contro}</em></> : `Scattano da sole. Ne hai ${S.trappole.length} su ${MASSIMO_TRAPPOLE}.`}</p>
        <button type="button" className="as-tondo" onClick={onIndietro} aria-label="Torna alle squadre"><Icona n="indietro" misura={14} /></button>
      </header>
      <div className="as-scelte" style={{ '--n': 2 }}>
        {Object.entries(TRAPPOLE).map(([k, t]) => {
          const no = percheTrappola(S, scelta.q, k), su = bozza === k
          return (
            <button key={k} type="button" data-oro={g.v.oro} className={`as-scelta ${su ? 'as-su' : ''} ${no ? 'as-no' : ''}`} aria-pressed={su} onClick={() => (su ? g.piazza(scelta.q, k) : g.setBozza(k))}>
              <Ritratto di={`trappola:${k}`} />
              <span><strong>{su && !no ? 'Piazza' : t.corto}</strong><em>{no && su ? PERCHE[no] : <><Icona n="oro" misura={13} />{costoTrappola(S, k)}</>}</em></span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
