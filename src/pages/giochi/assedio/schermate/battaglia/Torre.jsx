import { useState } from 'react'
import Icona from '../../icone'
import Dettagli from '../../../dettagli/Dettagli'
import { cambia, voci } from '../../dati/numeri'
import { TORRI, nomeDi, prossimi, statDi } from '../../dati/torri'
import { costoMiglioria, ricavo, rincaro, uguali } from '../../motore/comandi'
import { MASSIMO, PER_TIPO, compagni } from '../../motore/intesa'
import { chiaveTorre } from '../../stile'
import { Ritratto } from '../../ui'

const MIRE = { primo: 'il più avanti', forte: 'il più robusto', debole: 'il più debole' }

export default function Torre({ S, g, t }) {
  const [vendo, setVendo] = useState(false)
  const st = statDi(t), dopo = prossimi(t), T = TORRI[t.tipo], tira = ['arcieri', 'mangano', 'specchio'].includes(t.tipo), mira = t.mira ?? st.mira ?? 'primo'
  const scelto = r => g.bozza && g.bozza.ramo === r.ramo
  const tocca = r => { if (!scelto(r)) g.setBozza({ liv: t.liv + 1, ramo: r.ramo }); else g.migliora(t.id, r.ramo) }
  const aiuti = T.quieto ? 0 : Math.min(MASSIMO, compagni(S, t).length), intesa = `+${Math.round(aiuti * PER_TIPO * 100)}%`
  const provo = g.bozza && dopo.find(scelto)
  return (
    <div className="as-torre">
      <header className="as-riga">
        <Ritratto di={chiaveTorre(t.tipo, t.liv, t.ramo)} className="as-ritratto-p" />
        {provo ? <p className="as-cosa"><b>{provo.nome}</b> {provo.dice} <em>{cambia(t.tipo, st, provo).join(' · ')}</em></p>
          : <p className="as-cosa"><b>{nomeDi(t)}</b> {t.fino ? `Restano ${t.fino <= S.ondata ? 'fino alla fine di questa ondata' : `fino all’ondata ${t.fino}`}.` : t.liv === 4 ? `${st.dice} Al massimo.` : t.liv === 3 ? st.dice : t.liv === 2 && dopo.length ? 'Toccane una per i numeri. Poi non si cambia più.' : `${T.fa}.`}{aiuti > 0 && <em> Intesa {intesa}</em>}</p>}
        <Dettagli titolo={nomeDi(t)} righe={[T.contro, ...voci(t.tipo, st), uguali(S, t.tipo) > 2 && ['Prezzo', rincaro(S, t.tipo)], ...(T.quieto ? [] : [['Intesa', aiuti ? `${intesa} di danno: ha accanto ${aiuti} ${aiuti === 1 ? 'tipo diverso' : 'tipi diversi'}` : 'Nessuna: mettile accanto torri o squadre diverse']])]} />
        <button type="button" className="as-tondo" onClick={g.lascia} aria-label="Chiudi"><Icona n="chiudi" misura={14} /></button>
      </header>
      {dopo.length > 0 && (
        <div className="as-rami" style={{ '--n': dopo.length }}>
          {dopo.map(r => {
            const c = costoMiglioria(S, t.tipo, r.costo), no = g.v.oro < c, su = scelto(r)
            return (
              <button key={r.ramo ?? 'su'} type="button" className={`as-ramo ${su ? 'as-su' : ''} ${no ? 'as-no' : ''}`} aria-pressed={!!su} onClick={() => tocca(r)}>
                <Ritratto di={chiaveTorre(t.tipo, t.liv + 1, r.ramo)} />
                <span><strong>{su ? (no ? 'Mancano monete' : 'Conferma') : t.liv === 3 ? 'Chiama i maestri' : r.ramo ? r.nome : 'Livello 2'}</strong>{(!r.ramo || t.liv === 3) && <small>{cambia(t.tipo, st, r).slice(0, 2).join(' · ')}</small>}<em><Icona n="oro" misura={13} />{c}</em></span>
              </button>
            )
          })}
        </div>
      )}
      {!provo && <div className="as-mosse">
        {tira && <button type="button" onClick={() => g.mira(t.id, Object.keys(MIRE)[(Object.keys(MIRE).indexOf(mira) + 1) % 3])}><Icona n="mira" misura={16} />Mira {MIRE[mira]}</button>}
        {t.strada && <button type="button" onClick={() => { g.setBozza(null); g.setScelta({ tipo: 'raduno', id: t.id }) }}><Icona n="sposta" misura={16} />Sposta</button>}
        {!t.fino && <button type="button" className={vendo ? 'as-sicuro' : ''} onClick={() => (vendo ? g.vendi(t.id) : setVendo(true))}><Icona n="vendi" misura={16} />{vendo ? (t.strada ? 'Sì, congeda' : 'Sì, vendi') : t.nuova ? 'Togli' : t.strada ? 'Congeda' : 'Vendi'} +{ricavo(t)}</button>}
      </div>}
    </div>
  )
}
