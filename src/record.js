import { useCallback, useState } from 'react'

const CHIAVE = 'assedio_record'

function leggi() {
  try { return JSON.parse(localStorage.getItem(CHIAVE) || '{}') } catch { return {} }
}

export function useRecord() {
  const [record, setRecord] = useState(leggi)
  const onRecord = useCallback((k, v) => {
    setRecord(r => {
      const n = { ...r, [k]: Math.max(r[k] ?? 0, Number(v) || 0) }
      try { localStorage.setItem(CHIAVE, JSON.stringify(n)) } catch { /* quota piena */ }
      return n
    })
  }, [])
  return { record, onRecord }
}
