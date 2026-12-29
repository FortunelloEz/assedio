import { useState } from 'react'
import { MISSIONI, NODI_MAPPA } from '../motore/costanti'
import { probabilitaMissione, puoInviare } from '../motore/eventi'
import { haCovo, lavoratoriLiberi, zonaEsplorabile } from '../motore/stato'

export default function Missioni({ S, onBorgo, onLancia }) {
  const rivaliVivi = S.rivali.filter((r) => r.viva && S.nodi.find((n) => n.id === r.id)?.scoperto)
  const luoghiCoperti = S.nodi.filter((n) => !n.scoperto && zonaEsplorabile(S, n.id))
  const [bersaglioRivale, setBersaglioRivale] = useState(rivaliVivi[0]?.id ?? '')
  const [bersaglioLuogo, setBersaglioLuogo] = useState(luoghiCoperti[0]?.id ?? '')
  const covo = haCovo(S)
  const liberi = lavoratoriLiberi(S).length

  return (
    <main className="vl">
      <div className="vl-mappa-wrap">
        <div className="vl-header-min">
          <button type="button" onClick={onBorgo}>‹ Borgo</button>
          <span className="vl-badge">Oro: {Math.floor(S.risorse.oro)} · Liberi: {liberi}</span>
        </div>

        <section className="vl-card">
          <strong>Covo delle spie · Tempo fermo fino al rientro</strong>
          <small style={{ color: '#e2caa0' }}>
            {covo
              ? 'Ogni missione impegna un abitante per la sua durata. Se fallisce il rancore sale.'
              : 'Costruisci il Covo delle spie nel villaggio per sbloccare spionaggio e sabotaggi.'}
          </small>
        </section>

        {!liberi && <small>Se invii un addetto, lascerà il lavoro. Al rientro dovrai riassegnarlo.</small>}
        {rivaliVivi.length > 0 && (
          <section className="vl-card">
            <small>Casata bersaglio</small>
            <div className="vl-tre">
              {rivaliVivi.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  className={bersaglioRivale === r.id ? 'vl-attivo' : ''}
                  onClick={() => setBersaglioRivale(r.id)}
                >
                  {r.nome}
                </button>
              ))}
            </div>
          </section>
        )}

        {luoghiCoperti.length > 0 && (
          <section className="vl-card">
            <small>Zona vicina da esplorare</small>
            <div className="vl-due">
              {luoghiCoperti.map((n) => {
                const def = NODI_MAPPA.find((x) => x.id === n.id)
                return (
                  <button
                    key={n.id}
                    type="button"
                    className={bersaglioLuogo === n.id ? 'vl-attivo' : ''}
                    onClick={() => setBersaglioLuogo(n.id)}
                  >
                    {def?.nome ?? n.id}
                  </button>
                )
              })}
            </div>
          </section>
        )}

        <section className="vl-card">
          {MISSIONI.map((m) => {
            const target = m.bisognoBersaglio === 'luogo' ? bersaglioLuogo : bersaglioRivale
            const permessa = puoInviare(S, m.id, target)
            return (
              <div key={m.id} className="vl-riga" style={{ borderBottom: '1px solid #4e3622', paddingBottom: 7 }}>
                <div style={{ flex: 1, minWidth: 160 }}>
                  <strong>{m.nome}</strong> · <small>{probabilitaMissione(S, m.id)}% · {m.durata}s · {m.costo.oro} oro</small>
                  <div style={{ fontSize: 12, color: '#d9be92' }}>{m.descr}</div>
                </div>
                <button type="button" className="vl-primario" disabled={!permessa} onClick={() => onLancia(m.id, target)}>
                  Invia
                </button>
              </div>
            )
          })}
        </section>

        {S.missioniAttive.length > 0 && (
          <section className="vl-card">
            <strong>In corso</strong>
            {S.missioniAttive.map((m) => (
              <div key={m.id} className="vl-riga" style={{ fontSize: 13 }}>
                <span>{MISSIONI.find((x) => x.id === m.missioneId)?.nome} → {m.bersaglioId}</span>
                <b>{Math.ceil(m.resto)}s</b>
              </div>
            ))}
          </section>
        )}
      </div>
    </main>
  )
}
