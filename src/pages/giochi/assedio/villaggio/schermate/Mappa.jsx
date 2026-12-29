import { CASATE, MISSIONI, NODI_MAPPA } from '../motore/costanti'
import { paga } from '../motore/economia'
import { probabilitaMissione, puoInviare } from '../motore/eventi'
import { forzaRivale } from '../motore/rivali'
import { haCovo, soldatiRiserva, zonaEsplorabile } from '../motore/stato'

export default function Mappa({ S, scelto, setScelto, onBorgo, onMissione, onAttacca, onCitta }) {
  const def = NODI_MAPPA.find((n) => n.id === scelto) ?? NODI_MAPPA[0]
  const statoNodo = S.nodi.find((n) => n.id === def.id)
  const rivale = def.tipo === 'sede' && def.casata !== S.casata && statoNodo?.scoperto ? S.rivali.find((r) => r.id === def.casata) : null
  const ris = soldatiRiserva(S).length
  const covo = haCovo(S)

  return (
    <main className="vl">
      <div className="vl-mappa-wrap">
        <div className="vl-header-min">
          <button type="button" onClick={onBorgo}>‹ Borgo</button>
          <span className="vl-badge">Mappa in pausa · {ris} sold. pronti</span>
        </div>

        <div className="vl-pergamena" aria-label="Mappa del regno">
          <svg aria-hidden="true" viewBox="0 0 100 112" style={{ position:'absolute', inset:0, width:'100%', height:'100%' }}>
            <path fill="#9d763e" opacity=".21" d="M0 0H100V25Q70 8 44 31T0 29ZM0 100Q18 82 44 98T100 88V112H0Z"/>
            <path fill="none" stroke="#719393" strokeWidth="2" d="M62 -2Q53 14 64 28T57 61T64 89T57 114"/>
            <path fill="none" stroke="#765633" strokeWidth=".55" strokeDasharray="1.5 1" d="M22 25L48 22L78 22L69 56L80 85L56 81L34 67L20 83M22 25L38 40L50 52L69 56M38 40L34 67L50 52L56 81M48 22L38 40"/>
            <g stroke="#826132" fill="none" strokeWidth=".55"><path d="M6 48l6 -10 6 10m-3 -5 4 -7 7 12M73 40l6 -9 6 9m-3 -5 4 -7 6 12"/></g>
            <text x="50" y="106" textAnchor="middle" fill="#60411d" fontSize="5" letterSpacing="1.3">IL REGNO</text>
          </svg>
          {NODI_MAPPA.map((n) => {
            const sn = S.nodi.find((x) => x.id === n.id)
            const c = n.casata && sn?.scoperto ? CASATE.find((x) => x.id === n.casata) : null
            const mio = sn?.presidio === S.casata
            const bg = mio ? '#1f7a4c' : c ? c.colore : sn?.scoperto ? (n.tipo === 'corona' ? '#8c6a1a' : '#5e4527') : '#3a2b1d'
            return (
              <button
                key={n.id}
                type="button"
                className="vl-nodo"
                style={{
                  left: `${n.x}%`,
                  top: `${n.y}%`,
                  background: bg,
                  borderColor: scelto === n.id ? '#fff' : '#f1c671',
                  color: '#fff6e0',
                }}
                onClick={() => setScelto(n.id)}
              >
                {sn?.scoperto ? `${n.tipo === 'corona' ? '★ ' : mio ? '◆ ' : ''}${n.nome.split(' ')[0]}` : '?'}
              </button>
            )
          })}
        </div>

        <section className="vl-card">
          <small>Il tempo riparte nel borgo. Ogni missione impegna un lavoratore, anche se già assegnato.</small>
          <div className="vl-riga">
            <strong>{statoNodo?.scoperto ? def.nome : 'Zona nella nebbia'}</strong>
            <small>{statoNodo?.scoperto ? def.tipo : 'Da esplorare'}</small>
          </div>
          <p style={{ margin: 0, fontSize: 13, color: '#e6cea1' }}>
            {statoNodo?.scoperto ? def.descr : 'Manda gli esploratori in una zona vicina a quelle già scoperte.'}
          </p>

          {def.id === 'citta' && statoNodo?.scoperto && (
            <button
              type="button"
              className="vl-primario"
              disabled={S.controlloCitta || ris < 3 || !paga(S, { pane: 30, oro: 40 })}
              onClick={onCitta}
            >
              {S.controlloCitta ? 'Città Vecchia già presidiata' : 'Presidia la Corona (30 pane, 40 oro, 3 sold.)'}
            </button>
          )}

          {!statoNodo?.scoperto && (
            <>
              <button
                type="button"
                className="vl-primario"
                disabled={!puoInviare(S, 'esplora', def.id)}
                onClick={() => onMissione('esplora', def.id)}
              >
                Manda esploratori (8 oro · {probabilitaMissione(S, 'esplora')}%)
              </button>
              {!zonaEsplorabile(S, def.id) && <small>Si raggiunge solo attraverso una zona già scoperta.</small>}
            </>
          )}

          {rivale && rivale.viva && (
            <>
              <div className="vl-riga" style={{ fontSize: 13 }}>
                <span>Forza stimata: <strong>{rivale.spiatoFino > S.t ? forzaRivale(rivale) : '~' + Math.round(forzaRivale(rivale) * 0.9)}</strong></span>
                <span>Torri: <strong>{rivale.spiatoFino > S.t ? rivale.torri.length : '?'}</strong> · Rancore: {rivale.rancore}</span>
              </div>
              {rivale.spiatoFino > S.t && <small>{rivale.soldati} soldati · Porta {rivale.portaHp} · Prossima incursione possibile tra {Math.ceil(Math.max(0, 160-S.t, rivale.treguaFino-S.t, rivale.prossimoAttacco-S.t))} s</small>}
              <button type="button" className="vl-primario" disabled={ris < 1 || S.inAllarme} onClick={() => onAttacca(rivale.id)}>
                {S.inAllarme ? 'Respingi prima la razzia' : 'Dichiara assalto (' + ris + ' in riserva)'}
              </button>
              <div className="vl-due">
                {MISSIONI.filter((m) => m.bisognoBersaglio === 'rivale').map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    disabled={!puoInviare(S, m.id, rivale.id)}
                    onClick={() => onMissione(m.id, rivale.id)}
                  >
                    {m.nome}<br />{(m.id === 'granaio' || m.id === 'cancello') && <small>Rischio cattura · </small>}<small>{covo ? `${m.costo.oro} oro · ${probabilitaMissione(S, m.id)}%` : 'Serve Covo'}</small>
                  </button>
                ))}
              </div>
            </>
          )}

          {rivale && !rivale.viva && (
            <small style={{ color: '#9ee6b3' }}>Sede già conquistata!</small>
          )}
        </section>

        {S.missioniAttive.length > 0 && (
          <section className="vl-card">
            <strong>Missioni in corso ({S.missioniAttive.length})</strong>
            {S.missioniAttive.map((m) => (
              <div key={m.id} className="vl-riga" style={{ fontSize: 13 }}>
                <span>{MISSIONI.find((x) => x.id === m.missioneId)?.nome} → {m.bersaglioId}</span>
                <b>{Math.ceil(m.resto)}s ({m.prob}%)</b>
              </div>
            ))}
          </section>
        )}
      </div>
    </main>
  )
}
