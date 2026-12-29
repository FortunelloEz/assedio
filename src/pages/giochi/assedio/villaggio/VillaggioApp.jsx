import { useCallback, useEffect, useRef, useState } from 'react'
import { ridotto } from '../opzioni'
import { cancellaVillaggio, caricaVillaggio, salvaVillaggio } from './motore/archivio'
import { chiudiAttacco, comandoAttacco, preparaAttacco } from './motore/attacco'
import { DT } from './motore/costanti'
import { racimola, scambiaMercato } from './motore/economia'
import {
  armaSoldato,
  congedaSoldato,
  assegnaLavoratore,
  costruisciLotto,
  costruisciTorre,
  creaAbitante,
  demolisciLotto,
  demolisciTorre,
  miglioraLotto,
  miglioraTorre,
  riparaDifese,
  riparaLotto,
  spostaLotto,
} from './motore/edifici'
import { conquistaCitta, lanciaMissione, scegliEvento } from './motore/eventi'
import { passo } from './motore/passo'
import { nuovaPartita } from './motore/stato'
import Attacco from './schermate/Attacco'
import Borgo from './schermate/Borgo'
import Fine from './schermate/Fine'
import Ingresso from './schermate/Ingresso'
import Mappa from './schermate/Mappa'
import Missioni from './schermate/Missioni'
import './villaggio.css'

export default function VillaggioApp({ uid, extra = '', onNav, opzioni }) {
  const [errore, setErrore] = useState(false)
  const [S, setS] = useState(() => caricaVillaggio(uid))
  const sRef = useRef(null)
  useEffect(() => {
    sRef.current = S
  }, [S])
  const [, force] = useState(0)
  const bump = useCallback(() => force((x) => x + 1), [])
  const fermo = ridotto(opzioni)

  const parti = extra.split('/').filter(Boolean)
  const [, id] = parti
  const lottoValido = id === 'castello' || S?.piazzole.some(p => p.id === id) || S?.lotti.some(l => String(l.id) === id)
  function percorso() {
    if (!S || !extra) return ''
    if (S.fine) return 'fine'
    if (S.attacco) return 'attacco/' + S.attacco.rivaleId
    if (S.eventoAttivo) return 'borgo'
    if (parti[0] === 'lotto' && lottoValido) return 'lotto/' + id
    if (parti[0] === 'mappa' && S.nodi.some(n => n.id === id)) return 'mappa/' + id
    return ['missioni', 'mappa', 'guida'].includes(extra) ? extra : 'borgo'
  }
  const via = percorso()
  const [vista, param] = via.split('/')
  useEffect(() => {
    if (via !== extra) onNav(via ? 'villaggio/' + via : 'villaggio', { replace: true })
  }, [via, extra, onNav])

  const salvaOra = useCallback(() => {
    if (sRef.current) {
      setErrore(!salvaVillaggio(uid, sRef.current))
    }
  }, [uid])

  // Motore principale a passo fisso 1/30 s quando siamo nel borgo o in attacco.
  useEffect(() => {
    let raf = 0
    let last = 0
    let acc = 0
    let tickSalva = 0
    let ultimoAggiornamento = 0

    const gira = (now) => {
      const S = sRef.current
      const dt = last ? Math.min(0.1, (now - last) / 1000) : 0
      last = now
      if (!document.hidden && S && !S.fine && !S.attacco?.esito && (S.attacco || (!S.pausa && !S.pausaAuto)) && (vista === 'borgo' || vista === 'lotto' || vista === 'attacco')) {
        acc += dt
        let changed = false
        while (acc >= DT) {
          passo(S, DT)
          if (S.eventoAttivo || S.attacco?.esito) salvaOra()
          acc -= DT
          changed = true
          tickSalva++
          if (tickSalva >= 300) {
            tickSalva = 0
            salvaOra()
          }
        }
        if (changed) {
          if (S.fine) {
            salvaOra()
            onNav('villaggio/fine', { replace: true })
          }
          if (now - ultimoAggiornamento >= 100 || S.fine || S.attacco?.esito || S.eventoAttivo) {
            ultimoAggiornamento = now
            bump()
          }
        }
      }
      raf = requestAnimationFrame(gira)
    }
    raf = requestAnimationFrame(gira)

    const onVis = () => {
      last = 0
      if (document.hidden) salvaOra()
    }
    document.addEventListener('visibilitychange', onVis)
    window.addEventListener('pagehide', salvaOra)
    return () => {
      cancelAnimationFrame(raf)
      document.removeEventListener('visibilitychange', onVis)
      window.removeEventListener('pagehide', salvaOra)
      salvaOra()
    }
  }, [uid, vista, bump, onNav, salvaOra])

  function avviaNuova(casata, modo) {
    const nuova = nuovaPartita({ casata, modo, seme: (Date.now() % 1e9) + 1 })
    sRef.current = nuova
    salvaOra()
    setS(nuova)
    onNav('villaggio/borgo')
  }

  function annulla() {
    if (!cancellaVillaggio(uid, sRef.current)) return setErrore(true)
    setErrore(false)
    sRef.current = null
    setS(null)
    onNav('villaggio', { replace: true })
  }

  function faiAzione(tipo, a, b) {
    const cur = sRef.current
    if (!cur || cur.attacco || cur.eventoAttivo || cur.fine) return
    let ok = false
    if (tipo === 'costruisci') ok = costruisciLotto(cur, a, b)
    else if (tipo === 'migliora') ok = miglioraLotto(cur, a)
    else if (tipo === 'ripara') ok = riparaLotto(cur, a)
    else if (tipo === 'demolisci') ok = demolisciLotto(cur, a)
    else if (tipo === 'sposta') ok = spostaLotto(cur, a, b)
    else if (tipo === 'addetti') ok = assegnaLavoratore(cur, a, b)
    else if (tipo === 'creaAbitante') ok = creaAbitante(cur)
    else if (tipo === 'scambia') ok = scambiaMercato(cur, a, b)
    else if (tipo === 'congeda') ok = congedaSoldato(cur, a)
    else if (tipo === 'arma') ok = armaSoldato(cur, a)
    else if (tipo === 'torre') ok = costruisciTorre(cur, a, b)
    else if (tipo === 'miglioraTorre') ok = miglioraTorre(cur, a)
    else if (tipo === 'demolisciTorre') ok = demolisciTorre(cur, a)
    else if (tipo === 'riparaDifese') ok = riparaDifese(cur)
    else if (tipo === 'racimola') ok = racimola(cur, a)
    if (ok) {
      salvaOra()
      bump()
    }
  }

  return <>
    {errore && <div role="alert" className="vl-errore">Salvataggio bloccato. Verifica lo spazio o se la partita è cambiata in un’altra scheda.</div>}
    {schermata()}
  </>
  function schermata() {
    if (!S || !vista) {
      return (
        <Ingresso
          salvata={S}
          onNuova={avviaNuova}
          onRiprendi={() => onNav('villaggio/borgo')}
          onAnnulla={annulla}
          onIndietro={() => onNav('')}
        />
      )
    }

    if (vista === 'fine' || S.fine) {
      return (
        <Fine
          S={S}
          onNuova={annulla}
          onEsci={() => onNav('')}
        />
      )
    }

    if (vista === 'mappa') {
      return (
        <Mappa
          scelto={param || 'citta'}
          setScelto={id => onNav('villaggio/mappa/' + id, { replace: true })}
          S={S}
          onBorgo={() => onNav('villaggio/borgo')}
          onMissione={(id, bers) => {
            if (lanciaMissione(S, id, bers)) {
              salvaOra()
              bump()
            }
          }}
          onAttacca={(rivaleId) => {
            if (preparaAttacco(S, rivaleId)) {
              salvaOra()
              onNav(`villaggio/attacco/${rivaleId}`)
            }
          }}
          onCitta={() => {
            if (conquistaCitta(S)) {
              salvaOra()
              bump()
            }
          }}
        />
      )
    }

    if (vista === 'missioni') {
      return (
        <Missioni
          S={S}
          onBorgo={() => onNav('villaggio/borgo')}
          onLancia={(id, bers) => {
            if (lanciaMissione(S, id, bers)) {
              salvaOra()
              bump()
            }
          }}
        />
      )
    }

    if (vista === 'attacco' && S.attacco) {
      return (
        <Attacco
          S={S}
          ridotto={fermo}
          onCmd={(cmd, arg) => {
            if (comandoAttacco(S, cmd, arg)) {
              salvaOra()
              bump()
            }
          }}
          onChiudi={() => {
            chiudiAttacco(S)
            salvaOra()
            onNav(S.fine ? 'villaggio/fine' : 'villaggio/borgo')
          }}
        />
      )
    }

    const selezione =
      vista === 'lotto' && param
        ? param === 'castello'
          ? { kind: 'castello', id: 'castello' }
          : param.startsWith('t')
            ? { kind: 'torre', id: param }
            : { kind: 'lotto', id: Number(param) }
        : null

    return (
      <Borgo
        infoAperta={vista === 'guida'}
        setInfoAperta={aperta => onNav(aperta ? 'villaggio/guida' : 'villaggio/borgo', { replace: true })}
        S={S}
        ridotto={fermo}
        selezione={selezione}
        onSelezione={(hit) => {
          if (!hit) onNav('villaggio/borgo', { replace: true })
          else onNav(`villaggio/lotto/${hit.id}`, { replace: true })
        }}
        onAzione={faiAzione}
        onMappa={() => onNav('villaggio/mappa')}
        onMissioni={() => onNav('villaggio/missioni')}
        onTogglePausa={() => { if (sRef.current) sRef.current.pausa = !sRef.current.pausa; salvaOra(); bump() }}
        onVel={(v) => { if (sRef.current) sRef.current.vel = v; salvaOra(); bump() }}
        onEvento={(sc) => { if (sRef.current) scegliEvento(sRef.current, sc); salvaOra(); bump() }}
        onChiudiGuida={() => { if (sRef.current) sRef.current.guidaChiusa = true; salvaOra(); bump() }}
        onEsci={() => { salvaOra(); onNav('villaggio') }}
      />
    )
  }
}
