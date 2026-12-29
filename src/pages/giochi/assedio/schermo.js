import { useEffect } from 'react'

// Lo schermo resta acceso durante la battaglia.
export function useSchermoAcceso(attivo = true) {
  useEffect(() => {
    if (!attivo) return undefined
    let lock = null
    let vivo = true
    const prendi = () => {
      const chiedi = navigator.wakeLock?.request
      if (!chiedi) return
      chiedi.call(navigator.wakeLock, 'screen')
        .then(l => { if (vivo) lock = l; else l.release().catch(() => {}) })
        .catch(() => {})
    }
    prendi()
    const onVis = () => { if (document.visibilityState === 'visible' && vivo) prendi() }
    document.addEventListener('visibilitychange', onVis)
    return () => {
      vivo = false
      document.removeEventListener('visibilitychange', onVis)
      lock?.release?.().catch(() => {})
    }
  }, [attivo])
}
