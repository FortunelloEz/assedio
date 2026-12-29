import { useEffect, useRef, useState } from 'react'
import { creaScenaVillaggio } from '../scena/scenaVillaggio'

export default function Attacco({ S, ridotto, onCmd, onChiudi }) {
  const hostRef = useRef(null)
  const scenaRef = useRef(null)
  const [no3d, setNo3d] = useState(false)
  const A = S.attacco

  useEffect(() => {
    if (!hostRef.current || !A) return
    let vista
    try {
      vista = creaScenaVillaggio(hostRef.current, { S, modalita: 'attacco', ridotto })
      scenaRef.current = vista
    } catch {
      queueMicrotask(() => setNo3d(true))
    }
    return () => {
      scenaRef.current = null
      vista?.smonta()
    }
  }, [A?.rivaleId]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    let raf
    let last = 0
    const tick = (now) => {
      const dt = last ? Math.min(0.08, (now - last) / 1000) : 0.016
      last = now
      if (scenaRef.current && S.attacco) {
        scenaRef.current.disegna(S, dt, null)
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [S])

  if (!A) return null

  const pctPorta = Math.round((A.portaHp / Math.max(1, A.portaMax)) * 100)
  const pctCast = Math.round((A.castelloHp / Math.max(1, A.castelloMax)) * 100)

  return (
    <main className="vl vl-borgo">
      <div ref={hostRef} className="vl-scena-host" />

      <div className="vl-hud-top">
        <div className="vl-riga">
          <strong>Assalto · {A.nome}</strong>
          <span className="vl-badge">Villaggio congelato</span>
        </div>
        <div className="vl-barre-vita">
          <div className="vl-barra">
            <i style={{ width: `${pctPorta}%`, background: '#d97706' }} />
            <span>Porta {Math.ceil(A.portaHp)}/{A.portaMax}</span>
          </div>
          <div className="vl-barra">
            <i style={{ width: `${pctCast}%`, background: '#dc2626' }} />
            <span>Castello {Math.ceil(A.castelloHp)}/{A.castelloMax}</span>
          </div>
        </div>
        <div className="vl-stato-riga">
          <span>Riserve: <b>{A.riserve.length}</b> · In marcia: <b>{A.inCampo.length}</b></span>
          <span>Caduti: <b>{A.persi}</b> · {Math.floor(A.t)}s</span>
        </div>
      </div>

      {no3d && (
        <div className="vl-fallback-list">
          <div className="vl-card">Tavolo 3D non disponibile: la battaglia procede dai comandi qui sotto.</div>
        </div>
      )}

      {A.esito ? (
        <section className="vl-overlay-card">
          <h3>
            {A.esito === 'vinta'
              ? `Vittoria! ${A.nome} è caduta`
              : A.esito === 'razzia'
                ? 'Razzia compiuta!'
                : A.esito === 'ritiro'
                  ? 'Colonna ritirata'
                  : 'Assalto respinto'}
          </h3>
          <p>
            Caduti: {A.persi} · Sopravvissuti in ritorno: {A.riserve.length + A.inCampo.length}.
          </p>
          <button type="button" className="vl-primario" onClick={onChiudi}>
            Torna al villaggio
          </button>
        </section>
      ) : (
        <section className="vl-drawer" style={{ bottom: 0 }}>
          <div className="vl-due">
            <button type="button" className="vl-primario" disabled={!A.riserve.length} onClick={() => onCmd('a')}>
              Via A · sinistra ({Math.min(3, A.riserve.length)})
            </button>
            <button type="button" className="vl-primario" disabled={!A.riserve.length} onClick={() => onCmd('b')}>
              Via B · destra ({Math.min(3, A.riserve.length)})
            </button>
          </div>
          <div className="vl-tre">
            <button type="button" disabled={!A.scudiUsi || !A.inCampo.length} onClick={() => onCmd('scudi')}>
              Scudi {A.scudiUsi ? '●' : '×'}
            </button>
            <button type="button" disabled={!A.caricaUsi || !A.inCampo.length} onClick={() => onCmd('carica')}>
              Carica {A.caricaUsi ? '●' : '×'}
            </button>
            <button type="button" disabled={!A.fuocoUsi} onClick={() => onCmd('fuoco')}>
              Fuoco {A.fuocoUsi ? '●' : '×'}
            </button>
          </div>
          <button type="button" onClick={() => onCmd('ritiro')}>
            {A.portaHp <= 0 ? 'Torna col bottino (razzia)' : 'Ritira la colonna'}
          </button>
        </section>
      )}
    </main>
  )
}
