import { useState } from 'react'
import Icona from '../../icone'
import Dettagli from '../../../dettagli/Dettagli'
import { voci } from '../../dati/numeri'
import { TORRI, tipiPer } from '../../dati/torri'
import { costoTorre, perche, rincaro, uguali, vietate } from '../../motore/comandi'
import { postoVicino } from '../../motore/schieramento'
import { arriva } from '../../motore/torri'
import { chiaveTorre } from '../../stile'
import { TRAPPOLE } from '../../dati/trappole'
import { costoTrappola } from '../../motore/trappole'
import { Ritratto } from '../../ui'
import Trappole from './Trappole'

const RUOLO = { arcieri: 'Tiro rapido', mangano: 'Sui gruppi', brina: 'Rallenta', specchio: 'Anti corazza', mulino: 'Produce oro', campo: 'Scopre e frena' }
const PERCHE = { oro: 'Mancano monete' }
/** Primo tocco: si vede il cerchio e che cosa fa. Secondo tocco: si costruisce. */
export default function Costruire({ S, g }) {
  const [trappole, setTrappole] = useState(false)
  const { scelta, bozza, v } = g, via = scelta.tipo === 'strada', p = via ? scelta.q : scelta.p, alta = !via && S.mappa.piazzole[p][2] === 'alta', lista = tipiPer(via).filter(t => !vietate(S).includes(t))
  const T = bozza && TORRI[bozza]
  const caro = t => !TORRI[t].massimo && uguali(S, t) > 1, squadre = !via && tipiPer(true).some(t => !vietate(S).includes(t))
  const vuoto = T && !via && !arriva(S, { tipo: bozza, liv: 1, ramo: null, x: S.mappa.piazzole[p][0], y: S.mappa.piazzole[p][1], alta })
  const allaStrada = () => { const q = postoVicino(S, ...S.mappa.piazzole[p]); if (q) { g.setBozza(null); g.setScelta({ tipo: 'strada', q }) } }
  const tocca = t => { if (bozza !== t) g.setBozza(t); else g.costruisci(p, t) }
  if (via && trappole) return <Trappole S={S} g={g} onIndietro={() => { g.setBozza(null); setTrappole(false) }} />
  return (
    <div className="as-costruire">
      <header className="as-riga">
        {T ? <p className="as-cosa"><b>{T.nome}</b> {caro(bozza) && !vuoto ? '' : `${T.fa}. `}{vuoto ? <em className="as-vuoto">Da qui non arriva alla strada.</em> : <em>{caro(bozza) ? `Ne hai già ${uguali(S, bozza)}: costa di più. Alterna i tipi.` : voci(bozza, T.liv[0]).filter(([k]) => bozza !== 'brina' || k !== 'Danno al secondo').slice(0, 2).map(([k, x]) => `${k}\u00a0${x}`).join(' · ')}</em>}</p> : <p className="as-cosa"><b>{via ? 'Sulla strada' : alta ? 'Piazzola alta' : 'Piazzola libera'}</b> {via ? 'Davanti chi ferma, dietro chi tira.' : alta ? 'Da qui si vede più lontano.' : 'Che cosa costruisci?'}</p>}
        {T && <Dettagli titolo={T.nome} righe={[T.contro, rincaro(S, bozza) && ['Prezzo', rincaro(S, bozza)], ...Object.values(T.rami).map(r => [r.nome, r.dice])]} />}
        <button type="button" className="as-tondo" onClick={g.lascia} aria-label="Chiudi"><Icona n="chiudi" misura={14} /></button>
      </header>
      <div className={!via ? 'as-scelte as-difese' : 'as-scelte'} style={{ '--n': via || lista.length + squadre > 4 ? 3 : 2 }}>
        {lista.map((t, i) => {
          const no = perche(S, p, t), c = costoTorre(S, t), su = bozza === t
          return (
            <button key={t} type="button" data-oro={v.oro} className={`as-scelta ${su ? 'as-su' : ''} ${no ? 'as-no' : ''}`} aria-pressed={su} aria-keyshortcuts={String(i + 1)} disabled={no === 'massimo'} onClick={() => tocca(t)}>
              <Ritratto di={chiaveTorre(t)} />
              <span><strong>{su && !no ? (via ? 'Schiera' : 'Costruisci') : TORRI[t].corto}</strong>{!via && !su && <small>{caro(t) ? `Ne hai ${uguali(S, t)}` : RUOLO[t]}</small>}<em>{no && su ? PERCHE[no] ?? (TORRI[t].massimo === 1 ? 'Ne hai già una' : 'Al massimo due') : <><Icona n="oro" misura={13} />{c}{caro(t) && <b aria-label="rincarato">↑</b>}</>}</em></span>
            </button>
          )
        })}
        {via && S.mappa.regno && (
          <button type="button" className="as-scelta as-a-strada" onClick={() => { g.setBozza(null); setTrappole(true) }}>
            <Ritratto di="trappola:pali" />
            <span><strong>Trappole</strong><small>Da {Math.min(...Object.keys(TRAPPOLE).map(k => costoTrappola(S, k)))}</small></span>
          </button>
        )}
        {squadre && (
          <button type="button" className="as-scelta as-a-strada" onClick={allaStrada}>
            <Ritratto di={chiaveTorre('fanti')} />
            <span><strong>Fanti</strong><small>Sulla strada</small></span>
          </button>
        )}
      </div>
    </div>
  )
}
