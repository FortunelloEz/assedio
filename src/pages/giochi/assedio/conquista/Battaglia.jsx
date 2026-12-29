import { useEffect, useRef, useState } from 'react'
import { creaScena } from '../scena/scena'
import { racconta } from '../suoni'
import { ridotto } from '../opzioni'
import { Btn } from '../ui'
import { CASE, TERRE } from './regno'
import { comando, ripeti, tick } from './campo'

function quadro(g) {
  const { S, at } = g
  return {
    mura: S.mura,
    max: S.muraMax,
    esito: S.esito,
    vinta: (S.esito === 'persa') === at,
    uccisi: S.conti.uccisi,
    riserve: g.riserve,
    coda: S.coda.length,
    tempo: Math.floor(S.t),
    scudi: g.scudi,
    carica: g.carica,
    nemici: S.nemici.length,
    leve: S.leve.map((l) => Math.ceil(l.pronta)),
  }
}
/** Una frase sola, la cosa utile adesso. */
function suggerisci(q, ponte) {
  const [cosa, chiude, riapre] = ponte ? ['Il ponte', 12, 19] : ['Il cancello destro', 6, 18]
  if (!q.riserve) return q.scudi || q.carica ? 'Tutti in marcia. Scudi e Carica valgono una volta: usali sotto le torri.' : 'Tutti in marcia verso il castello.'
  const gruppi = q.riserve === 1 ? 'un gruppo' : q.riserve + ' gruppi'
  if (q.tempo < chiude) return cosa + ' si chiude fra ' + (chiude - q.tempo) + ' s. Hai ' + gruppi + ' da mandare.'
  if (q.tempo < riapre) return cosa + ' riapre fra ' + (riapre - q.tempo) + ' s: ' + (riapre - q.tempo < 6 ? 'manda adesso.' : 'aspetta un attimo.')
  return 'Via libera: manda ' + gruppi + '.'
}
export default function Battaglia({ p, uid, fai, opzioni }) {
  const b = p.scontro,
    at = b.h === p.io
  const key = 'assedio_campo_' + (uid || 'ospite')
  const battaglia = p.id + '_' + b.id + '_' + b.campo
  const [g] = useState(() => {
    let foto
    try {
      foto = JSON.parse(localStorage.getItem(key))
    } catch {}
    return ripeti(b, p.io, foto?.battaglia === battaglia ? foto : null)
  })
  const el = useRef(null),
    [q, mostra] = useState(() => quadro(g)),
    [fermo, pausa] = useState(true)
  const [errore, setErrore] = useState(false),
    [quota, setQuota] = useState(false)
  const vivo = useRef(false)
  function gioca(ok) {
    vivo.current = ok
    pausa(!ok)
  }
  useEffect(() => {
    let scena,
      raf,
      prima = 0,
      resto = 0
    const salva = () => {
      try {
        localStorage.setItem(key, JSON.stringify({ battaglia, frame: g.frame, ordini: g.ordini }))
      } catch {
        setQuota(true)
      }
    }
    function nascondi() {
      if (document.hidden) {
        gioca(false)
        salva()
      }
    }
    const frame = (t) => {
      const dt = prima ? Math.min(0.12, (t - prima) / 1000) : 0
      prima = t
      if (vivo.current && !g.S.esito) {
        resto += dt
        while (resto >= 1 / 30 && !g.S.esito) {
          scena.segna(g.S)
          tick(g)
          resto -= 1 / 30
          if (g.frame % 30 === 0 || g.S.esito) salva()
          if (g.frame % 4 === 0 || g.S.esito) mostra(quadro(g))
        }
        scena.fatti(g.S.ev)
        racconta(g.S.ev)
        g.S.ev = []
      }
      scena.disegna(g.S, dt)
      raf = requestAnimationFrame(frame)
    }
    try {
      scena = creaScena(el.current, {
        mappa: g.S.mappa,
        S: g.S,
        ridotto: ridotto(opzioni),
        suTocco: ({ x, y }) => {
          if (!at && vivo.current) comando(g, 'capo', x, y)
        },
      })
      raf = requestAnimationFrame(frame)
    } catch {
      queueMicrotask(() => setErrore(true))
    }
    document.addEventListener('visibilitychange', nascondi)
    return () => {
      document.removeEventListener('visibilitychange', nascondi)
      cancelAnimationFrame(raf)
      scena?.smonta()
      salva()
    }
  }, [g, at, key, opzioni, battaglia])
  function dai(t) {
    comando(g, t)
    mostra(quadro(g))
  }
  const ponte = g.S.mappa.id === 'cinghiale'
  const persi = Math.round((q.uccisi * b.n) / Math.min(30, b.n))
  const fine = () => fai({ tipo: 'campo', id: b.id, vinta: g.S.esito === 'persa', persi, brecce: q.max - q.mura })
  return (
    <section className="cq-campo">
      <div className="cq-riga">
        <strong>
          {at ? 'Assalto' : 'Difesa'} · {TERRE[b.a].nome}
        </strong>
        <span>{CASE[b.h].truppa}</span>
      </div>
      <div className="cq-riga">
        <span>
          Mura {q.mura}/{q.max}
        </span>
        <span>
          {q.nemici} in marcia · {q.tempo}s
        </span>
      </div>
      <div ref={el} className="cq-tavolo" />
      {quota && <p>Spazio esaurito. Alla riapertura potresti ripartire dall’inizio dello scontro.</p>}
      {errore ? (
        <>
          <p>Il tavolo 3D non è disponibile.</p>
          <Btn onClick={() => fai({ tipo: 'delega', id: b.id })}>Affida ai capitani</Btn>
        </>
      ) : q.esito ? (
        <>
          <h2>
            {q.vinta ? 'Vittoria' : g.ritiro ? 'Ritirata' : 'Sconfitta'} · {persi} caduti nella colonna
          </h2>
          <Btn onClick={fine}>Continua</Btn>
        </>
      ) : fermo ? (
        <>
          <p>
            {at
              ? 'I tuoi camminano da soli: chi arriva al castello ne abbatte le mura. Tu scegli quando mandarli e da che lato.'
              : 'Fermali prima del castello. Tocca la strada per spostare il comandante e usa i due tasti quando i nemici ci passano sopra.'}
          </p>
          <Btn onClick={() => gioca(true)}>{q.tempo ? 'Riprendi' : 'Inizia lo scontro'}</Btn>
        </>
      ) : (
        <>
          {at ? (
            <>
              <p aria-live="polite">{suggerisci(q, ponte)}</p>
              <div className="cq-griglia">
                {['Sinistra', 'Destra'].map((l, i) => (
                  <Btn key={l} disabled={!q.riserve || !!q.coda} onClick={() => dai(i ? 'b' : 'a')}>
                    {l}
                  </Btn>
                ))}
                <button disabled={!q.scudi || !q.nemici} onClick={() => dai('scudi')}>
                  Scudi · più vita
                </button>
                <button disabled={!q.carica || !q.nemici} onClick={() => dai('carica')}>
                  Carica · corrono
                </button>
              </div>
            </>
          ) : (
            <div className="cq-griglia">
              {(ponte ? ['Ponte', 'Chiusa'] : ['Cancello', 'Tronchi']).map((l, i) => (
                <Btn key={l} disabled={q.leve[i] > 0} onClick={() => dai(i)}>
                  {l} {q.leve[i] > 0 ? q.leve[i] + 's' : ''}
                </Btn>
              ))}
            </div>
          )}
          <div className="cq-riga">
            <button onClick={() => gioca(false)}>Pausa</button>
            {at && <button onClick={() => dai('ritiro')}>Ritira la colonna</button>}
          </div>
        </>
      )}
    </section>
  )
}
