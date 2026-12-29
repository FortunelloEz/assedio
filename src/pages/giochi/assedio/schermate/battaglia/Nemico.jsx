import Icona from '../../icone'
import { NEMICI, maiuscola, rimedi } from '../../dati/nemici'
import { vietate } from '../../motore/stato'
import { Ritratto } from '../../ui'

const passo = v => (v < 0.5 ? 'Lento' : v < 1 ? 'Normale' : 'Veloce'), corazza = a => (!a ? 'Nessuna' : a < 5 ? 'Leggera' : a < 10 ? 'Pesante' : 'Enorme')
/** Chi è quello che è stato toccato, e che cosa lo ferma con le torri di questa mappa. */
export default function Nemico({ S, tipo, onChiudi }) {
  const N = NEMICI[tipo]
  return (
    <div className="as-torre as-nemico">
      <header className="as-riga">
        <Ritratto di={`mini:${tipo}`} className="as-ritratto-p" />
        <p className="as-cosa"><b>{N.nome}</b> {N.dice}</p>
        <button type="button" className="as-tondo" onClick={onChiudi} aria-label="Chiudi"><Icona n="chiudi" misura={14} /></button>
      </header>
      <p className="as-rimedio"><b>Lo ferma</b> {maiuscola(rimedi(tipo, { no: vietate(S), leve: S.leve.map(l => l.tipo) }))}.</p>
      <dl className="as-tratti"><div><dt>Passo</dt><dd>{passo(N.vel)}</dd></div><div><dt>Corazza</dt><dd>{corazza(N.arm)}</dd></div><div><dt>Se passa</dt><dd>{N.mura ? `−${N.mura} mura` : 'Niente'}</dd></div></dl>
    </div>
  )
}
