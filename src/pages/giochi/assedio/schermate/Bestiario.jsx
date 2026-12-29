import { useState } from 'react'
import { CAMPAGNA, MAPPA } from '../dati/mappe'
import { NEMICI, maiuscola, rimedi } from '../dati/nemici'
import { COSTO_MAESTRI } from '../dati/regno'
import { TIPI, TORRI } from '../dati/torri'
import { TRAPPOLE } from '../dati/trappole'
import { leggi } from '../motore/ondate'
import { aperta } from '../progressi'
import { chiaveTorre } from '../stile'
import { Pagina, Ritratto } from '../ui'

const DOVE = Object.fromEntries(Object.keys(NEMICI).map(t => [t, t === 'carro' ? null : t === 'ribelle' ? MAPPA.contea : CAMPAGNA.find(m => m.ondate.some(o => leggi(o).some(g => g.tipo === t)))]))
export default function Bestiario({ record, onNav }) {
  const [parte, setParte] = useState('nemici')
  return (
    <Pagina titolo="Bestiario" onIndietro={() => onNav('')} indietro="Assedio">
      <div className="as-modi as-parti" role="tablist">{[['nemici', 'Chi arriva'], ['torri', 'Chi difende']].map(([k, t]) => <button key={k} type="button" role="tab" aria-selected={parte === k} onClick={() => setParte(k)}><b>{t}</b></button>)}</div>
      {parte === 'nemici' ? (
        <ul className="as-bestie">
          {Object.entries(NEMICI).map(([t, N]) => {
            const visto = !DOVE[t] || aperta(record, DOVE[t].id)
            return <li key={t} className={visto ? '' : 'as-ignoto'}><Ritratto di={`mini:${t}`} /><div><h2>{visto ? N.nome : 'Non ancora visto'}</h2>{visto ? <><p>{N.dice}</p><p className="as-batti"><b>Lo batte</b> {maiuscola(rimedi(t))}.</p></> : <p>Si incontra a {DOVE[t].nome}.</p>}</div></li>
          })}
        </ul>
      ) : <><p className="as-nota">Ogni torre e ogni squadra arriva al livello 3. Poi, con {COSTO_MAESTRI} monete, chiami i maestri: il ramo scelto guadagna il 40% di danno e, per le squadre, il 45% di vita.</p>{TIPI.map(t => (
        <section key={t} className="as-albero">
          <h2 className="as-h2">{TORRI[t].nome}</h2><p className="as-nota">{TORRI[t].fa}. {TORRI[t].contro}</p>
          <div className="as-rami-tutti">
            <div><Ritratto di={chiaveTorre(t)} /><b>Livello 1</b></div><div><Ritratto di={chiaveTorre(t, 2)} /><b>Livello 2</b></div>
            {Object.entries(TORRI[t].rami).map(([r, R]) => <div key={r} className="as-terzo"><Ritratto di={chiaveTorre(t, 3, r)} /><b>{R.nome}</b><small>{R.dice}</small></div>)}
          </div>
        </section>
      ))}
      <section className="as-albero"><h2 className="as-h2">Trappole</h2><p className="as-nota">Nei feudi, sulla strada.</p><div className="as-rami-tutti">{Object.entries(TRAPPOLE).map(([k, t]) => <div key={k}><Ritratto di={`trappola:${k}`} /><b>{t.nome}</b><small>{t.fa}. {t.contro}</small></div>)}</div></section></>}
    </Pagina>
  )
}
