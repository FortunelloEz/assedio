import { useMemo } from 'react'
import { CAMPAGNA } from '../dati/mappe'
import { contaMura } from '../dati/numeri'
import { NEMICI, rimedi } from '../dati/nemici'
import Icona from '../icone'
import { ripartenza } from '../motore/deposito'
import { fedeli } from '../motore/feudi'
import { stelle, vietate } from '../motore/stato'
import { Btn, Pagina, Ritratto } from '../ui'
import Merito from './Merito'
import { lato } from './battaglia/istantanea'

/** Chi è passato di più, e da dove: è il consiglio più utile per la prossima volta. */
function colpevole(S) {
  const q = Object.entries(S.conti.passati).map(([k, n]) => { const [tipo, strada] = k.split('@'); return { tipo, strada, n, peso: n * NEMICI[tipo].mura } }).sort((a, b) => b.peso - a.peso)[0]
  return q && { ...q, da: lato(S.mappa, q.strada) }
}
const PASSATE = new Set(['testuggine', 'viverna'])
export default function Fine({ S, record, onRiprova, onDaCapo, onNav }) {
  const vinta = S.esito === 'vinta', n = stelle(S), M = S.mappa, chi = useMemo(() => colpevole(S), [S])
  const dopo = vinta && !M.notte ? CAMPAGNA[CAMPAGNA.findIndex(m => m.id === M.id) + 1] : null, fatte = Math.max(0, S.ondata - 1), finale = vinta && M.id === 'porta', regno = vinta && M.id === 'corona'
  const { base, extra } = contaMura(S.mura, S.muraMax)
  const primato = record[`as_${M.id}`] ?? 0
  const titolo = M.notte ? 'La notte ha vinto' : finale ? 'È l’alba' : regno ? 'Il Re disfa i bauli' : vinta ? 'Siamo in piedi' : 'Le mura sono cadute'
  const sotto = M.notte ? `${fatte} ${fatte === 1 ? 'ondata respinta' : 'ondate respinte'}. ${fatte >= primato && fatte > 0 ? 'È il tuo record.' : `Il record qui è ${primato}.`}` : finale ? 'Il Re Muto non parlerà più. Casa Rovere ha tenuto il regno.' : regno ? 'Il Duca Nero è caduto e la strada è vostra. Il Re dice che lui ci ha sempre creduto.' : vinta ? M.nome : `${M.nome}, ondata ${S.ondata} di ${M.ondate.length}`
  return (
    <Pagina onIndietro={() => onNav('')} indietro="Assedio" className={`as-fine ${vinta ? 'as-fine-vinta' : 'as-fine-persa'}`}>
      <div className="as-esito">
        {vinta ? <div className="as-trofeo" role="img" aria-label={`${n} stelle su 3`}>{[0, 1, 2].map(i => <Icona key={i} n="stella" misura={i === 1 ? 82 : 60} className={i < n ? 'as-piena' : 'as-vuota'} />)}</div> : <Icona n={M.notte ? 'luna' : 'mura'} misura={84} className="as-rovina" />}
        <h1 className="as-h1">{titolo}</h1><p className="as-sotto">{sotto}</p>
      </div>
      <dl className="as-numeri">
        <div><dt>Mura</dt><dd>{base}/{S.muraMax}{extra > 0 && ` +${extra}`}</dd></div><div><dt>Abbattuti</dt><dd>{S.conti.uccisi}</dd></div><div><dt>Speso</dt><dd>{S.conti.speso}</dd></div>
      </dl>
      {vinta && n < 3 && S.modo !== 'storia' && <p className="as-nota as-centro">{S.conti.riprese ? 'Con una ripresa si arriva al massimo a due stelle.' : `Per tre stelle servono ${Math.ceil(S.muraMax * 0.8)} mura in piedi.`}</p>}
      {S.legge && <p className="as-nota as-centro">{S.legge === 'salva' ? 'Legittimità salva' : 'Legittimità persa'}: {fedeli(S) === 1 ? '1 feudo fedele' : `${fedeli(S)} feudi fedeli`} su {S.feudi.length}.</p>}
      {chi && (
        <div className="as-passato"><Ritratto di={`mini:${chi.tipo}`} /><p>{chi.n > 1 ? PASSATE.has(chi.tipo) ? 'Sono passate' : 'Sono passati' : PASSATE.has(chi.tipo) ? 'È passata' : 'È passato'} <b>{chi.n > 1 ? `${chi.n} ${NEMICI[chi.tipo].tanti}` : NEMICI[chi.tipo].nome}</b>{chi.da && `, ${chi.da}`}. Per fermarli: {rimedi(chi.tipo, { no: vietate(S), leve: S.leve.map(l => l.tipo) })}.</p></div>
      )}
      <Merito S={S} />
      <div className="as-azioni">
        {vinta && dopo && <Btn tono="rosso" className="as-largo as-grande" onClick={() => onNav(`campagna/${dopo.id}`)}><span>Avanti<small>{dopo.nome}</small></span></Btn>}
        {!vinta && S.foto?.length > 0 && !M.notte && S.modo !== 'ferro' && <Btn tono="rosso" className="as-largo as-grande" onClick={() => onRiprova(0)}><span>{ripartenza(S) === S.ondata ? 'Riprova l’ondata' : 'Riparti dall’ondata'} {ripartenza(S)}<small>Al massimo due stelle</small></span></Btn>}
        {!vinta && S.foto?.length > 1 && !M.notte && S.modo !== 'ferro' && <Btn tono="legno" className="as-largo" onClick={() => onRiprova(1)}>Torna all’ondata {ripartenza(S, 1)}</Btn>}
        <Btn tono={vinta || (!M.notte && S.modo !== 'ferro') ? 'legno' : 'rosso'} className="as-largo" onClick={onDaCapo}>{vinta ? 'Rigioca' : 'Da capo'}</Btn>
        <Btn tono="legno" className="as-largo" onClick={() => onNav(M.notte ? '' : 'campagna')}>{M.notte ? 'Torna al tavolo' : 'La campagna'}</Btn>
      </div>
    </Pagina>
  )
}
