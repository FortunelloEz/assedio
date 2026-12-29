import Icona from '../../icone'
import { contaMura } from '../../dati/numeri'
import { NEMICI } from '../../dati/nemici'

const VEL = [1, 2, 3]
/** La riga in alto: mura, monete, ondata. Più la vita del comandante nemico, quando c'è. */
export default function Cima({ v, pausa, vel, onPausa, onVel, onMenu }) {
  const q = v.mura / v.muraMax, { base, extra } = contaMura(v.mura, v.muraMax)
  return (
    <header className="as-cima">
      <div className="as-conti">
        <span className={`as-conto ${q <= 0.34 ? 'as-allarme' : ''}`} aria-label={`Mura ${base} su ${v.muraMax}${extra ? `, più ${extra}` : ''}`}><Icona n="mura" misura={17} /><b key={v.mura}>{base}{extra > 0 && <small>+{extra}</small>}</b></span>
        <span className="as-conto as-conto-oro" aria-label={`${v.oro} monete`}><Icona n="oro" misura={17} /><b>{v.oro}</b></span>
        <span className="as-conto" aria-label={v.notte ? `Ondata ${v.ondata}` : `Ondata ${v.ondata} di ${v.totale}`}><Icona n="ondata" misura={16} /><b>{v.ondata}{!v.notte && <small>/{v.totale}</small>}</b></span>
      </div>
      <div className="as-comandi">
        <button type="button" className="as-tondo as-vel" onClick={() => onVel(VEL[(VEL.indexOf(vel) + 1) % 3])} aria-label={`Velocità ${vel}, tocca per cambiare`}>{vel}×</button>
        <button type="button" className={`as-tondo ${pausa ? 'as-acceso' : ''}`} onClick={() => onPausa(!pausa)} aria-pressed={pausa} aria-label={pausa ? 'Riprendi' : 'Pausa'}><Icona n={pausa ? 'via' : 'pausa'} misura={15} /></button>
        <button type="button" className="as-tondo" onClick={onMenu} aria-label="Menu"><Icona n="menu" misura={15} /></button>
      </div>
      {v.boss && <div className="as-boss" role="img" aria-label={`${NEMICI[v.boss.tipo].nome}: ${Math.ceil(v.boss.vita * 100)} per cento`}><span>{NEMICI[v.boss.tipo].nome}{v.boss.piedi && ', a piedi'}</span><i style={{ '--q': v.boss.vita }} /></div>}
    </header>
  )
}
