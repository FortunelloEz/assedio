import Icona from '../../icone'
import { NEMICI } from '../../dati/nemici'
import { LEVE } from '../../motore/leve'
import { suona } from '../../suoni'
import { Ritratto } from '../../ui'
import Nemico from './Nemico'
import Costruire from './Costruire'
import Torre from './Torre'

/** Il vassoio in basso cambia con quello che è stato toccato. Vuoto, dice chi arriva. */
export default function Vassoio({ ref, S, g, consiglio }) {
  const { v, scelta, lascia } = g, torre = ['torre', 'raduno'].includes(scelta?.tipo) && v.torri.find(t => t.id === scelta.id)
  return (
    <section ref={ref} className="as-vassoio" aria-label="Ordini">
      {consiglio && <p className="as-guida" role="status">{consiglio}</p>}
      {['piazzola', 'strada'].includes(scelta?.tipo) ? <Costruire S={S} g={g} />
        : scelta?.tipo === 'raduno' && torre ? <Attende testo="Tocca la strada dove mandare la squadra. Finché marcia non combatte." onNo={() => g.setScelta({ tipo: 'torre', id: torre.id })} />
          : torre ? <Torre key={`${torre.id}${torre.liv}`} S={S} g={g} t={torre} />
            : scelta?.tipo === 'capo' ? <Attende testo="Tocca la strada dove mandare il Comandante." onNo={lascia}>{v.feudi && <button type="button" className="as-btn as-btn-rosso as-armi" disabled={!v.armi} onClick={g.richiama}><Icona n="corno" misura={17} /><span>Alle armi<small>{v.armi ? 'Sei reclute, due ondate' : v.richiami ? 'Sono già in campo' : 'Finite'}</small></span></button>}</Attende>
              : scelta?.tipo === 'nemico' ? <Nemico S={S} tipo={scelta.di} onChiudi={lascia} />
                : <Attesa v={v} g={g} lezione={S.mappa.id === 'sentiero' && S.modo !== 'ferro'} />}
    </section>
  )
}
const Attende = ({ testo, onNo, children }) => (
  <div className="as-attende"><Icona n="sposta" misura={22} /><div className="as-attende-corpo"><p>{testo}</p>{children}</div><button type="button" className="as-tondo" onClick={onNo} aria-label="Lascia stare"><Icona n="chiudi" misura={14} /></button></div>
)

function Attesa({ v, g, lezione }) {
  const guidaCapo = lezione && !g.ordinato && v.ondata === 1 && !v.campoVuoto && !v.capo.morto
  const primo = v.ondata === 0, ultima = !v.prossime.length
  return (
    <div className={v.leve.length || v.feudi ? 'as-attesa' : 'as-attesa as-senza-leve'}>
      <div className="as-riga-capo">
        <button type="button" className={guidaCapo ? 'as-capo as-ordine' : 'as-capo'} disabled={v.capo.morto > 0} onClick={() => g.setScelta({ tipo: 'capo' })} aria-label={v.capo.morto > 0 ? `Comandante a terra, torna fra ${v.capo.morto} secondi` : 'Comandante: dagli un ordine'}>
          <Ritratto di="mini:comandante" /><span>Comandante</span><i style={{ '--q': v.capo.vita }} />{v.capo.morto > 0 && <b>{v.capo.morto}</b>}
        </button>
        {v.leve.map((l, i) => (
          <button key={i} type="button" className={`as-leva ${l.pronta <= 0 && !l.muta ? 'as-pronta' : ''} ${l.attiva ? 'as-attiva' : ''} ${l.muta ? 'as-muta' : ''}`} style={{ '--q': 1 - l.pronta / l.piena }} onClick={() => g.tiraLaLeva(i)} aria-label={`${LEVE[l.tipo].nome}: ${l.muta ? 'bloccata dal Re Muto, tocca per mandare il Comandante' : l.pronta > 0 ? `pronta fra ${l.pronta} secondi` : 'pronta'}`}>
            <Icona n="ruota" misura={20} /><span>{v.leve.length > 1 || v.feudi ? LEVE[l.tipo].nome.split(' ')[0] : LEVE[l.tipo].nome}<small>{l.muta ? `Ferma, ${l.muta}\u00a0s` : l.attiva ? 'Al lavoro' : l.pronta > 0 ? `Fra ${l.pronta} s` : v.leve.length > 1 || v.feudi ? 'Tocca' : 'Tocca per azionare'}</small></span>
          </button>
        ))}
        {v.feudi && (
          <button type="button" className={`as-leva as-a-feudi ${v.feudi.chiama ? 'as-ordine' : ''}`} onClick={() => g.apriFeudi()} aria-label={`Feudi: ${v.feudi.fedeli} fedeli su ${v.feudi.tutti.length}`}>
            <Icona n="feudi" misura={20} /><span>Feudi<span className="as-umori" aria-hidden="true">{v.feudi.tutti.map((f, i) => <i key={i} data-umore={f.umore} style={{ '--q': f.consenso / 100 }} />)}</span></span>
          </button>
        )}
      </div>
      <div className="as-arrivi">
        {ultima ? <p className="as-nota">{v.campoVuoto ? 'Il campo è libero.' : `È l’ultima ondata. ${v.restano === 1 ? 'Ne resta uno.' : `Ne restano ${v.restano}.`}`}</p> : (
          <><h2 className="as-dopo">{v.campoVuoto ? 'Sta per arrivare' : 'Dopo questa arriva'}</h2><ul>
            {v.prossime.map(p => <li key={p.tipo + p.strada}><button type="button" className={p.nuovo ? 'as-nuovo' : ''} onClick={() => { suona('tocco'); g.setScelta({ tipo: 'nemico', di: p.tipo, strada: p.tipo === 'stormo' ? `${p.strada}^` : p.strada }) }}><Ritratto di={`mini:${p.tipo}`} /><b>{p.quanti}</b><span><strong>{p.quanti > 1 ? NEMICI[p.tipo].tanti : NEMICI[p.tipo].nome}</strong>{p.da && <small>{p.da}</small>}</span></button></li>)}
          </ul></>
        )}
      </div>
      {!ultima && (
        <button type="button" className={`as-btn as-chiama ${primo && !v.torri.length ? 'as-btn-legno' : 'as-btn-rosso'}`} disabled={!v.chiama} onClick={g.chiama}>
          <Icona n="corno" misura={19} />
          <span>{primo ? 'Che vengano' : v.chiama ? (v.campoVuoto ? 'Chiama subito' : 'Chiama la prossima') : 'Stanno arrivando'}</span>
          {v.chiama && v.premio > 0 && <em>+{v.premio}<Icona n="oro" misura={15} /></em>}
          {v.campoVuoto && v.conto !== null && <small>{v.conto} s</small>}
        </button>
      )}
    </div>
  )
}
