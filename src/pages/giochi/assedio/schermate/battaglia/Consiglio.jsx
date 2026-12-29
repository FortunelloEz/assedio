import { CARTE, DONI } from '../../dati/consiglio'
import Icona from '../../icone'
import { Btn, Foglio } from '../../ui'

/** Fra due ondate arriva qualcuno con una proposta. Le conseguenze sono scritte: si sceglie, non si indovina. */
export default function Consiglio({ carta, oro, ondata, onScegli, onAltri }) {
  if (carta.doni) return (
    <Foglio titolo="Un dono per la notte" stretto>
      <p className="as-nota">{ondata} ondate respinte. Vale fino alla fine.</p>
      <div className="as-risposte">
        {carta.doni.map((id, i) => { const d = DONI.find(q => q.id === id); return <button key={id} type="button" onClick={() => onScegli(i)}><strong>{d.nome}</strong><small>{d.nota}</small></button> })}
      </div>
      {!carta.cambiata && <Btn tono="legno" className="as-largo" onClick={onAltri}>Altri tre, una volta sola</Btn>}
    </Foglio>
  )
  const c = CARTE.find(q => q.id === carta.id)
  return (
    <Foglio titolo={c.chi} stretto>
      <p className="as-dice">«{c.dice}»</p>
      <div className="as-risposte">
        {c.scelte.map((s, i) => {
          const no = s.oro < 0 && oro < -s.oro
          return <button key={s.t} type="button" disabled={no} onClick={() => onScegli(i)}><strong>{s.t}</strong><small>{s.nota}</small>{no && <em><Icona n="oro" misura={13} />Ne hai {oro}</em>}</button>
        })}
      </div>
    </Foglio>
  )
}
