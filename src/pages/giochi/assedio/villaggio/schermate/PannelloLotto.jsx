import { useState } from 'react'
import {
  EDIFICI,
  LOTTI_VILLAGGIO,
  OMINO_COSTO_PANE,
  PIAZZOLE_CAMPO,
  SOLDATO_COSTO,
  TIPI_EDIFICI,
  TIPI_TORRI,
  TORRI_CAMPO,
  ZONA_ETICHETTA,
} from '../motore/costanti'
import { paga } from '../motore/economia'
import { costoDifese, costoEdificio, costoRiparaLotto, costoTorre } from '../motore/edifici'
import { bonusZona, haCaserma, lavoratoriLiberi, lettiTotali, popTotale, soldatiRiserva } from '../motore/stato'

const fmtCosto = (c) =>
  Object.entries(c || {})
    .map(([k, v]) => `${v} ${k}`)
    .join(' · ')

export default function PannelloLotto({ S, selezione, spostaDa, onChiudi, onAzione, onSpostaDa, onMissioni }) {
  const [conferma, setConferma] = useState(false)
  if (!selezione) return null

  function smantella(azione, id) {
    return conferma ? <div className="vl-due">
      <button type="button" onClick={() => { setConferma(false); onAzione(azione, id) }}>Demolisci</button>
      <button type="button" onClick={() => setConferma(false)}>No</button>
    </div> : <button type="button" onClick={() => setConferma(true)}>Smantella (60%)</button>
  }

  if (selezione.kind === 'castello') {
    const pop = popTotale(S)
    const letti = lettiTotali(S)
    const lib = lavoratoriLiberi(S).length
    const ris = soldatiRiserva(S).length
    const caserma = haCaserma(S)
    const ferito = costoDifese(S)
    const attesa = Math.ceil((S.effetti.racimolaT ?? 0) - S.t)
    const recluta = soldatiRiserva(S).find(u => u.abitanteId)
    return (
      <section className="vl-drawer" aria-label="Castello">
        <div className="vl-riga">
          <h3>Castello · {pop}/{letti} ab. ({lib} lib., {ris} ris.)</h3>
          <button type="button" onClick={onChiudi}>Chiudi</button>
        </div>
        <div className="vl-due">
          <button
            type="button"
            disabled={pop >= letti || S.risorse.pane < OMINO_COSTO_PANE}
            onClick={() => onAzione('creaAbitante')}
          >
            + Abitante<br /><small>{OMINO_COSTO_PANE} pane</small>
          </button>
          <button
            type="button"
            disabled={!caserma || !paga(S, SOLDATO_COSTO) || !S.abitanti.some((a) => a.ruolo === 'lavoratore' && !a.inMissione)}
            onClick={() => onAzione('arma', 'fante')}
          >
            + Fante (usa 1 ab.)<br /><small>{caserma ? fmtCosto(SOLDATO_COSTO) : 'Serve Caserma'}</small>
          </button>
          <button
            type="button"
            disabled={!caserma || !paga(S, { pane: 12, armi: 2, oro: 12 }) || !S.abitanti.some((a) => a.ruolo === 'lavoratore' && !a.inMissione)}
            onClick={() => onAzione('arma', 'cavaliere')}
          >
            + Cavaliere<br /><small>12 pane · 2 armi · 12 oro</small>
          </button>
          <button
            type="button"
            disabled={!caserma || !paga(S, { legno: 24, pietra: 14, armi: 2 }) || !S.abitanti.some((a) => a.ruolo === 'lavoratore' && !a.inMissione)}
            onClick={() => onAzione('arma', 'ariete')}
          >
            + Ariete<br /><small>24 legno · 14 pietra · 2 armi</small>
          </button>
        </div>
        {!caserma && <small>Costruisci la Caserma per armare un lavoratore.</small>}
        {recluta && <button type="button" onClick={() => onAzione('congeda', recluta.id)}>Congeda {recluta.tipo} · +1 lavoratore</button>}
        {ferito && (
          <button type="button" className="vl-primario" disabled={!paga(S, ferito)} onClick={() => onAzione('riparaDifese')}>
            Ripara Porta e Castello · {fmtCosto(ferito)}
          </button>
        )}
        <small>{attesa > 0 ? 'Altra raccolta tra ' + attesa + ' s' : 'Raccogli a mano ogni 6 s'}</small>
        <div className="vl-tre">
          {['pane','legno','pietra'].map(k => <button key={k} type="button" disabled={attesa > 0} onClick={() => onAzione('racimola', k)}>+{k === 'pietra' ? 2 : 4} {k}</button>)}
        </div>
      </section>
    )
  }

  if (selezione.kind === 'torre') {
    const p = S.piazzole.find((x) => x.id === selezione.id)
    const geo = PIAZZOLE_CAMPO.find((x) => x.id === selezione.id)
    if (!p || !geo) return null
    return (
      <section className="vl-drawer" aria-label={geo.nome}>
        <div className="vl-riga">
          <h3>{geo.nome}{p.tipo ? ` · ${TORRI_CAMPO[p.tipo].corto} lv.${p.liv}` : ''}</h3>
          <button type="button" onClick={onChiudi}>Chiudi</button>
        </div>
        {!p.tipo ? (
          <div className="vl-griglia-build">
            {TIPI_TORRI.map((tipo) => {
              const def = TORRI_CAMPO[tipo]
              const costo = costoTorre(S, tipo, 1)
              return (
                <button
                  key={tipo}
                  type="button"
                  className="vl-btn-build"
                  disabled={!paga(S, costo)}
                  onClick={() => onAzione('torre', p.id, tipo)}
                >
                  <strong>{def.corto}</strong>
                  <small>{fmtCosto(costo)}</small>
                  <small>{def.descr}</small>
                </button>
              )
            })}
          </div>
        ) : (
          <div className="vl-due">
            <button
              type="button"
              disabled={!p.pronto || p.liv >= 3 || !paga(S, costoTorre(S, p.tipo, p.liv + 1))}
              onClick={() => onAzione('miglioraTorre', p.id)}
            >
              {p.liv >= 3 ? 'Livello max' : !p.pronto ? 'In cantiere…' : `Migliora (${fmtCosto(costoTorre(S, p.tipo, p.liv + 1))})`}
            </button>
            {smantella('demolisciTorre', p.id)}
          </div>
        )}
      </section>
    )
  }

  // Lotto villaggio
  const defGeo = LOTTI_VILLAGGIO[selezione.id]
  const l = S.lotti[selezione.id]
  if (!defGeo || !l) return null

  if (spostaDa !== null && spostaDa !== l.id && !l.tipo) {
    return (
      <section className="vl-drawer" aria-label="Conferma spostamento">
        <div className="vl-riga">
          <h3>Sposta qui: {defGeo.nome}</h3>
          <button type="button" onClick={() => onSpostaDa(null)}>Annulla</button>
        </div>
        <button type="button" className="vl-primario" onClick={() => onAzione('sposta', spostaDa, l.id)}>
          Conferma spostamento (gratis)
        </button>
      </section>
    )
  }

  if (!l.tipo) {
    return (
      <section className="vl-drawer" aria-label={defGeo.nome}>
        <div className="vl-riga">
          <h3>{defGeo.nome} · <small style={{ color: '#e5cc9b' }}>{ZONA_ETICHETTA[defGeo.zona]}{defGeo.esposto ? ' · Esposto' : ''}</small></h3>
          <button type="button" onClick={onChiudi}>Chiudi</button>
        </div>
        <div className="vl-griglia-build">
          {TIPI_EDIFICI.map((tipo) => {
            const def = EDIFICI[tipo]
            const costo = costoEdificio(S, tipo, 1)
            const bonus = bonusZona(defGeo, tipo) > 1
            return (
              <button
                key={tipo}
                type="button"
                className="vl-btn-build"
                disabled={!paga(S, costo)}
                onClick={() => onAzione('costruisci', l.id, tipo)}
              >
                <strong>{def.nome}{bonus ? ' ★ +' + Math.round((bonusZona(defGeo, tipo) - 1) * 100) + '%' : ''}</strong>
                <small>{fmtCosto(costo)}</small>
              </button>
            )
          })}
        </div>
      </section>
    )
  }

  const ed = EDIFICI[l.tipo]
  const costoRip = costoRiparaLotto(S, l.id)
  const costoUp = l.liv < 3 ? costoEdificio(S, l.tipo, l.liv + 1) : null
  const liberi = lavoratoriLiberi(S).length

  return (
    <section className="vl-drawer" aria-label={ed.nome}>
      <div className="vl-riga">
        <h3>
          {ed.nome} lv.{l.liv}
          {!l.pronto ? ' · ' + (S.pausa ? 'in pausa' : Math.ceil(ed.tempo - l.progresso) + ' s') : l.spento ? ' · spento!' : l.danneggiato ? ' · danneggiato' : ''}
        </h3>
        <button type="button" onClick={onChiudi}>Chiudi</button>
      </div>
      <small style={{ color: '#e2caa0' }}>HP {Math.ceil(l.hp)}/{l.maxHp} · {ed.descr}</small>

      <small>Scorte · {Math.floor(S.stock.grano)} grano · {Math.floor(S.stock.ferro)} ferro</small>
      {l.tipo === 'mercato' && l.pronto && !l.spento && <div className="vl-due">
        {['pane', 'legno', 'pietra', 'armi'].map(k => <button key={k} type="button" disabled={S.risorse.oro < 10} onClick={() => onAzione('scambia', 'oro', k)}>10 oro → {k}</button>)}
      </div>}
      {ed.maxAddetti > 0 && l.pronto && !l.spento && (
        <div className="vl-riga">
          <span>Addetti: <strong>{l.addetti}/{ed.maxAddetti}</strong> ({liberi} liberi)</span>
          <div style={{ display: 'flex', gap: 6 }}>
            <button type="button" disabled={l.addetti <= 0} onClick={() => onAzione('addetti', l.id, -1)}>−</button>
            <button type="button" disabled={l.addetti >= ed.maxAddetti || liberi <= 0} onClick={() => onAzione('addetti', l.id, 1)}>+</button>
          </div>
        </div>
      )}

      {l.tipo === 'covo' && l.pronto && !l.spento && (
        <button type="button" className="vl-primario" onClick={onMissioni}>Apri missioni e spie</button>
      )}

      {costoRip && (
        <button type="button" className="vl-primario" disabled={!paga(S, costoRip)} onClick={() => onAzione('ripara', l.id)}>
          Ripara ({fmtCosto(costoRip)})
        </button>
      )}

      <div className="vl-tre">
        <button type="button" disabled={!l.pronto || l.spento || !costoUp || !paga(S, costoUp)} onClick={() => onAzione('migliora', l.id)}>
          {costoUp ? `Liv. ${l.liv + 1} · ${fmtCosto(costoUp)}` : 'Max'}
        </button>
        <button type="button" disabled={S.inAllarme} onClick={() => onSpostaDa(l.id)}>
          {spostaDa === l.id ? 'Tocca un lotto vuoto' : 'Sposta'}
        </button>
        {smantella('demolisci', l.id)}
      </div>
    </section>
  )
}
