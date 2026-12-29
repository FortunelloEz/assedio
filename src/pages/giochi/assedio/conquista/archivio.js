import { supabase } from '../../../../lib/supabase'

const archivi = new Map()
const valida = (p) =>
  p?.v === 1 && p.id && p.zone?.length === 35 && p.case?.length === 4 && p.case[p.io] && p.turno >= 1 && p.turno <= 30

export function archivio(uid, db = supabase) {
  if (archivi.has(uid)) return archivi.get(uid)
  const key = 'assedio_conquista_v1_' + (uid || 'ospite'),
    ascolto = new Set()
  let copia = null,
    errore = false,
    occupato = false
  try {
    copia = JSON.parse(localStorage.getItem(key))
    if (copia && !valida(copia.p)) {
      errore = true
      copia = null
    }
  } catch {
    errore = true
  }
  let stato = { p: copia?.p, stato: uid ? 'Caricamento…' : 'Solo dispositivo', pronto: !uid, errore }
  function mostra(cambi) {
    stato = { ...stato, ...cambi }
    ascolto.forEach((fn) => fn())
  }
  function cache() {
    try {
      localStorage.setItem(key, JSON.stringify(copia))
      return true
    } catch {
      return false
    }
  }
  function remoto(r) {
    copia = { p: r.partita, base: r.revisione, rev: r.revisione }
    const ok = cache()
    mostra({ p: copia.p, conflitto: null, pronto: true, errore: false, stato: ok ? 'Sincronizzato' : 'Solo account' })
  }
  async function sincronizza() {
    if (!uid || occupato || stato.conflitto) return
    occupato = true
    try {
      while (true) {
        const { data: r, error } = await db
          .from('assedio_conquista')
          .select('revisione,partita')
          .eq('user_id', uid)
          .abortSignal(AbortSignal.timeout(7000))
          .maybeSingle()
        if (error) throw error
        if (r && !valida(r.partita)) {
          mostra({ blocco: true, stato: 'Salvataggio incompatibile. Aggiorna il gioco.' })
          break
        }
        if (copia?.invio && r?.revisione === copia.invio) copia.base = copia.invio
        if (r && (!copia || copia.base === copia.rev || r.revisione === copia.rev)) {
          remoto(r)
          break
        }
        if (!copia) {
          mostra({ pronto: true, stato: errore ? 'Copia locale illeggibile' : 'Account pronto' })
          break
        }
        if (r && r.revisione !== copia.base) {
          mostra({ pronto: true, conflitto: r, stato: 'Due versioni' })
          break
        }
        const rev = copia.rev
        copia.invio = rev
        cache()
        const valori = { partita: copia.p, revisione: rev }
        const q = db.from('assedio_conquista')
        const write = r
          ? q.update(valori).eq('user_id', uid).eq('revisione', copia.base)
          : q.insert({ ...valori, user_id: uid })
        const res = await write.select('revisione').abortSignal(AbortSignal.timeout(7000)).maybeSingle()
        if (res.error?.code === '23505') continue
        if (res.error) throw res.error
        if (!res.data) continue
        copia.base = rev
        const ok = cache()
        if (copia.rev === rev) {
          mostra({ pronto: true, stato: ok ? 'Sincronizzato' : 'Solo account', errore: false })
          break
        }
      }
    } catch {
      mostra({ pronto: true, stato: stato.errore ? 'Salvataggio non riuscito' : 'Offline · riprova' })
    } finally {
      occupato = false
    }
  }
  function salva(p) {
    copia = { ...copia, p, rev: crypto.randomUUID() }
    const ok = cache()
    mostra({ p, errore: !ok, stato: !ok ? 'Salvataggio non riuscito' : uid ? 'Sul dispositivo…' : 'Solo dispositivo' })
    sincronizza()
  }
  const api = {
    leggi: () => stato,
    ascolta: (fn) => {
      ascolto.add(fn)
      return () => ascolto.delete(fn)
    },
    sincronizza,
    salva,
    // Annullata, non cancellata: così vale anche senza rete e sugli altri dispositivi non torna indietro.
    annulla: () => salva({ ...stato.p, fine: { motivo: 'Partita annullata', vincitori: [] }, annullata: true }),
    scegli: (locale) => {
      const r = stato.conflitto
      if (!locale) return remoto(r)
      copia.base = r.revisione
      mostra({ conflitto: null })
      salva(copia.p)
    },
  }
  archivi.set(uid, api)
  return api
}
