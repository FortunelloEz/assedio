import { useEffect, useRef, useState } from 'react'
import { EGEMONIA_VITTORIA, EVENTI, LOTTI_VILLAGGIO, NOME_RIS, PIAZZOLE_CAMPO, RISORSE } from '../motore/costanti'
import { sceltaPossibile } from '../motore/eventi'
import { lavoratoriLiberi, lettiTotali, popTotale, prossimoSuggerimento, soldatiRiserva } from '../motore/stato'
import { creaScenaVillaggio } from '../scena/scenaVillaggio'
import PannelloLotto from './PannelloLotto'

export default function Borgo({
  S,
  ridotto,
  selezione,
  onSelezione,
  onAzione,
  onMappa,
  onMissioni,
  onTogglePausa,
  onVel,
  onEvento,
  onChiudiGuida,
  onEsci,
  infoAperta,
  setInfoAperta,
}) {
  const hostRef = useRef(null)
  const scenaRef = useRef(null)
  const selRef = useRef(selezione)
  useEffect(() => {
    selRef.current = selezione
  }, [selezione])
  const [no3d, setNo3d] = useState(false)
  const [spostaDa, setSpostaDa] = useState(null)
  const [conti, setConti] = useState(null)

  useEffect(() => {
    if (!hostRef.current) return
    let vista
    try {
      vista = creaScenaVillaggio(hostRef.current, {
        S,
        modalita: 'villaggio',
        ridotto,
        suTocco: (hit) => {
          if (!hit) {
            onSelezione(null)
            return
          }
          onSelezione(hit)
        },
      })
      scenaRef.current = vista
      if (S.inAllarme) vista.vai(S.portaRotta ? 'villaggio' : 'campo', true)
    } catch {
      queueMicrotask(() => setNo3d(true))
    }
    return () => {
      scenaRef.current = null
      vista?.smonta()
    }
  }, [S.id, ridotto]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    let raf
    let last = 0
    let frameN = 0
    let seguito = false
    const loop = (now) => {
      const dt = last ? Math.min(0.08, (now - last) / 1000) : 0.016
      last = now
      if (scenaRef.current) {
        if (S.ev.length) {
          if (!selRef.current && S.ev.some(e => e.t === 'portaCaduta')) scenaRef.current.vai('porta', ridotto)
          scenaRef.current.fatti(S.ev)
          S.ev.length = 0
        }
        if (S.inAllarme && S.portaRotta && !selRef.current && S.nemici.some(n => n.y >= 16) && !seguito) {
          scenaRef.current.vai('villaggio', ridotto)
          seguito = true
        }
        if (!S.inAllarme) seguito = false
        scenaRef.current.disegna(S, dt, selRef.current)
        if (++frameN === 1 || frameN % 30 === 0) setConti(scenaRef.current.conti())
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [S, ridotto])

  const vai = (preset) => {
    scenaRef.current?.vai(preset)
    if (preset === 'campo') onSelezione(null)
  }

  const evento = S.eventoAttivo ? EVENTI.find((e) => e.id === S.eventoAttivo) : null
  const guida = prossimoSuggerimento(S)
  const pop = popTotale(S)
  const letti = lettiTotali(S)
  const liberi = lavoratoriLiberi(S).length
  const riserve = soldatiRiserva(S).length
  const pctPorta = Math.round((S.portaHp / Math.max(1, S.portaMax)) * 100)
  const pctCast = Math.round((S.castelloHp / Math.max(1, S.castelloMax)) * 100)
  const egTarget = EGEMONIA_VITTORIA[S.modo] ?? 100
  const minaccia = [
    ...(S.prossimaRazzia ? [S.prossimaRazzia] : []),
    ...S.rivali.filter(r => r.viva && r.soldati >= 2).map(r => ({
      nome: S.nodi.find(n => n.id === r.id)?.scoperto ? r.nome : 'Incursione nemica',
      quando: Math.max(160, r.prossimoAttacco, r.treguaFino),
    })),
  ].sort((a,b) => a.quando - b.quando)[0]
  const mancaRazzia = minaccia ? Math.max(0, Math.ceil(minaccia.quando - S.t)) : null

  return (
    <main className="vl vl-borgo">
      <div ref={hostRef} className="vl-scena-host" />

      <div className="vl-alto">
      <div className="vl-hud-top">
        <div className="vl-risorse">
          {RISORSE.map((k) => (
            <div key={k} className="vl-ris">
              <span>{NOME_RIS[k]}</span>
              <b>{Math.floor(S.risorse[k] ?? 0)}</b>
            </div>
          ))}
        </div>

        <div className="vl-stato-riga">
          <span>
            <b>{pop}/{letti}</b> ab. · {liberi} lib · {riserve} ris · Eg {Math.floor(S.egemonia)}/{egTarget}
          </span>
          <div style={{ display: 'flex', gap: 3 }}>
            <button type="button" className={S.pausa ? 'vl-attivo' : ''} onClick={onTogglePausa}>
              {S.pausa ? 'Play' : 'Pausa'}
            </button>
            <button type="button" className={S.vel === 2 ? 'vl-attivo' : ''} onClick={() => onVel(S.vel === 2 ? 1 : 2)}>
              {S.vel === 2 ? '2×' : '1×'}
            </button>
          </div>
        </div>

        <div className="vl-barre-vita">
          <div className="vl-barra">
            <i style={{ width: `${pctPorta}%`, background: S.portaRotta ? '#dc2626' : '#d97706' }} />
            <span>{S.portaRotta ? 'PORTA CADUTA!' : `Porta ${Math.ceil(S.portaHp)}/${S.portaMax}`}</span>
          </div>
          <div className="vl-barra">
            <i style={{ width: `${pctCast}%`, background: '#1f7a4c' }} />
            <span>Castello {Math.ceil(S.castelloHp)}/{S.castelloMax}</span>
          </div>
        </div>
      </div>

      {(S.inAllarme || (mancaRazzia !== null && mancaRazzia <= 45)) && (
        <div className="vl-chip-avviso" role="status">
          <span>
            {S.inAllarme
              ? S.portaRotta
                ? `Nel villaggio! (${S.nemici.length + S.codaOndata.length} nemici)`
                : `Razzia nel campo (${S.nemici.length + S.codaOndata.length})`
              : `${minaccia.nome} fra ${mancaRazzia}s`}
          </span>
          <button
            type="button"
            onClick={() => vai(S.portaRotta ? 'villaggio' : 'campo')}
          >
            Vai
          </button>
        </div>
      )}

      </div>
      {no3d && (
        <div className="vl-fallback-list">
          <div className="vl-card">
            <strong>Modalità leggera (WebGL assente)</strong>
            <div className="vl-due">
              {LOTTI_VILLAGGIO.map((l) => (
                <button key={l.id} type="button" onClick={() => onSelezione({ kind: 'lotto', id: l.id })}>
                  {S.lotti[l.id].tipo ?? l.nome}
                </button>
              ))}
              {PIAZZOLE_CAMPO.map((p) => (
                <button key={p.id} type="button" onClick={() => onSelezione({ kind: 'torre', id: p.id })}>
                  {S.piazzole.find((x) => x.id === p.id)?.tipo ?? p.nome}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {guida && !S.inAllarme && !selezione && !evento && !infoAperta && (
        <div className="vl-guida">
          <span>{guida}</span>
          <button type="button" onClick={onChiudiGuida} aria-label="Chiudi suggerimento">×</button>
        </div>
      )}

      {evento && (
        <section className="vl-overlay-card" aria-label="Evento">
          <h3>{evento.titolo}</h3>
          <p>{evento.testo}</p>
          <button type="button" className="vl-primario" disabled={!sceltaPossibile(S, evento.a)} onClick={() => onEvento('a')}>{evento.a.label}</button>
          <button type="button" disabled={!sceltaPossibile(S, evento.b)} onClick={() => onEvento('b')}>{evento.b.label}</button>
          {(!sceltaPossibile(S, evento.a) || !sceltaPossibile(S, evento.b)) && <small>Per le opzioni disattivate mancano scorte o letti.</small>}
          {!sceltaPossibile(S, evento.a) && !sceltaPossibile(S, evento.b) && <button type="button" onClick={() => onEvento('passa')}>Lascia partire il messaggero</button>}
        </section>
      )}

      {infoAperta && !evento && (
        <section className="vl-overlay-card" aria-label="Guida e stato">
          <div className="vl-riga">
            <h3>Guida rapida</h3>
            <button type="button" onClick={() => setInfoAperta(false)}>Chiudi</button>
          </div>
          <p>Conquista tutte le sedi o raggiungi {egTarget} punti di egemonia. Una sede vale 35, una razzia 12 e Città Vecchia 20.</p>
          <p>• Un dito scorre tra Campo e Castello; due dita o rotella ingrandiscono.</p>
          <p>• Tocca un cerchio per costruire o assegnare omini (+/−). I soldati usano uno slot abitante.</p>
          <p>• Se cade la Porta non perdi: il Castello e le riserve difendono fino a HP 0.</p>
          {conti && (
            <small style={{ color: '#c9b086' }}>
              Scena: {conti.chiamate} chiamate · {Math.round(conti.triangoli)} tri · DPR {conti.densita.toFixed(2)}
            </small>
          )}
          <div className="vl-due">
            <button type="button" onClick={onMissioni}>Spie ({S.missioniAttive.length})</button>
            <button type="button" onClick={() => { onSelezione({ kind: 'castello', id: 'castello' }) }}>Castello</button>
          </div>
          <button type="button" onClick={onEsci}>Torna al menu Villaggio</button>
          <div style={{ maxHeight: 88, overflowY: 'auto', fontSize: 12, color: '#dcc295' }}>
            {S.diario.slice(0, 6).map((r, i) => <div key={i}>{r}</div>)}
          </div>
        </section>
      )}

      {!evento && !infoAperta && (
        <PannelloLotto
          key={selezione?.id}
          S={S}
          selezione={selezione}
          spostaDa={spostaDa}
          onChiudi={() => { setSpostaDa(null); onSelezione(null) }}
          onSpostaDa={setSpostaDa}
          onMissioni={onMissioni}
          onAzione={(azione, a, b) => {
            onAzione(azione, a, b)
            if (azione === 'sposta') setSpostaDa(null)
          }}
        />
      )}

      <nav inert={!!evento} className="vl-nav-bottom" aria-label="Comandi villaggio">
        <button type="button" onClick={() => vai('campo')}>
          <span>Campo</span>
          <small>Torri</small>
        </button>
        <button type="button" onClick={() => { vai('villaggio'); onSelezione({ kind: 'castello', id: 'castello' }) }}>
          <span>Borgo</span>
          <small>Castello</small>
        </button>
        <button type="button" onClick={onMappa}>
          <span>Mappa</span>
          <small>{S.rivali.filter((r) => r.viva).length} rivali</small>
        </button>
        <button type="button" onClick={() => setInfoAperta(!infoAperta)}>
          <span>(i)</span>
          <small>Aiuto</small>
        </button>
      </nav>
    </main>
  )
}
