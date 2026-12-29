import { OPERE, SOGLIA, entrate, fedele, furto, ostile, tendenza } from '../../dati/feudi'
import Icona from '../../icone'
import { costoOpera, fedeli, percheOpera } from '../../motore/feudi'
import { RICHIAMI, puoiRichiamare } from '../../motore/ospiti'
import { rendita } from '../../motore/stato'
import { suona } from '../../suoni'
import { Foglio } from '../../ui'
import { lato } from './istantanea'

const PERCHE = { oro: 'Mancano monete', fatta: 'Già fatto', puliti: 'Non serve ora' }
const segno = n => (n > 0 ? `+${n}` : n < 0 ? `−${-n}` : 'fermo')
const umore = f => (fedele(f) ? 'Fedele' : ostile(f) ? 'Ostile' : 'Incerto')

/** Cosa vuole il Re, in una riga. */
function legittimita(S) {
  const q = S.mappa.scadenza, n = fedeli(S)
  if (S.legge === 'salva') return 'Il Re è contento: la legittimità è salva.'
  if (S.legge === 'persa') return 'Il Re si è stancato: entrano il 30% di monete in meno.'
  return `Entro la fine dell’ondata ${q.ondata} il Re vuole ${q.servono} feudi fedeli. Adesso ${n ? n === 1 ? 'ce n’è 1' : `ce ne sono ${n}` : 'non ce n’è nessuno'}.`
}
export default function Feudi({ S, parte, scelto, onParte, onOpera, onArmi, onChiudi }) {
  const esercito = parte === 'esercito', i = S.feudi[scelto] ? scelto : 0, f = S.feudi[i]
  return (
    <Foglio titolo="I feudi" onChiudi={onChiudi}>
      <p className={`as-legge ${S.legge ?? ''}`}><Icona n="corona" misura={20} /><span>{legittimita(S)}</span></p>
      <div className="as-modi as-parti as-due-parti" role="tablist">
        {[['feudi', 'Villaggi'], ['esercito', 'Governo ed esercito']].map(([k, t]) => <button key={k} type="button" role="tab" aria-selected={esercito === (k === 'esercito')} onClick={() => { suona('tocco'); onParte(k, i) }}><b>{t}</b></button>)}
      </div>
      {esercito ? <Governo S={S} onOpera={onOpera} onArmi={onArmi} /> : (
        <>
          <div className="as-villaggi" role="radiogroup" aria-label="Quale villaggio">
            {S.feudi.map((q, k) => {
              const t = tendenza(q, S.corruzione)
              return (
                <button key={q.nome} type="button" role="radio" aria-checked={k === i} data-umore={umore(q)} onClick={() => { suona('tocco'); onParte('feudi', k) }}>
                  <strong>{q.nome}</strong>
                  <span className="as-consenso" role="img" aria-label={`Consenso ${q.consenso} su 100, fedele da ${SOGLIA}`}><i style={{ '--q': q.consenso / 100 }} /><u style={{ left: `${SOGLIA}%` }} /></span>
                  <small><b>{umore(q)}</b> {segno(t)}</small>
                </button>
              )
            })}
          </div>
          <p className="as-nota">{f.nome}, strada {lato(S.mappa, f.strada)}. {fedele(f) ? 'Fedele: paga 8 monete a ondata.' : ostile(f) ? 'Ostile: manda ribelli a metà strada.' : `Diventa fedele a ${SOGLIA}. Adesso è a ${f.consenso}.`}</p>
          <div className="as-opere">{Object.keys(OPERE).filter(k => OPERE[k].feudo).map(k => <Opera key={k} S={S} k={k} i={i} onOpera={onOpera} />)}</div>
        </>
      )}
    </Foglio>
  )
}
function Governo({ S, onOpera, onArmi }) {
  const ruba = Math.round(furto(S.corruzione) * 100), armi = puoiRichiamare(S)
  return (
    <>
      <div className="as-corruzione">
        <p><b>Corruzione {Math.round(S.corruzione)}%</b> Più spendi per i feudi, più sale.{ruba > 0 && ` Adesso i funzionari rubano il ${ruba}% delle entrate.`}</p>
        <span className="as-consenso as-ladri" aria-hidden="true"><i style={{ '--q': S.corruzione / 100 }} /></span>
        <p className="as-nota">Prossima ondata: {rendita(S)} monete. I feudi {entrate(S.feudi) < 0 ? `ne costano ${-entrate(S.feudi)}` : `ne portano ${entrate(S.feudi)}`}.</p>
      </div>
      <div className="as-opere">
        <button type="button" className={`as-opera ${armi ? '' : 'as-no'}`} disabled={!armi} onClick={onArmi}>
          <strong>Alle armi</strong><small>Sei reclute dove sta il Comandante, per due ondate. −5 consenso dappertutto</small><em>{S.richiami ? `Ancora ${S.richiami} su ${RICHIAMI}` : 'Finite'}</em>
        </button>
        {Object.keys(OPERE).filter(k => !OPERE[k].feudo).map(k => <Opera key={k} S={S} k={k} onOpera={onOpera} />)}
      </div>
    </>
  )
}
function Opera({ S, k, i, onOpera }) {
  const O = OPERE[k], no = percheOpera(S, k, i), acceso = O.accende && S.feudi[i].opere[k], fatta = no === 'fatta'
  return (
    <button type="button" aria-pressed={O.accende ? !!acceso : undefined} className={`as-opera ${acceso || fatta ? 'as-fatta' : ''} ${no && !fatta ? 'as-no' : ''}`} disabled={!!no} onClick={() => onOpera(k, i)}>
      <strong>{O.nome}</strong><small>{O.nota}</small>
      <em>{no ? PERCHE[no] : O.accende ? (acceso ? 'Acceso, tocca per togliere' : 'Gratis') : <><Icona n="oro" misura={13} />{costoOpera(S, k)}</>}</em>
    </button>
  )
}
