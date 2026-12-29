/** Chi ha fatto il lavoro: la torre migliore, e quanto hanno pesato Comandante e leve. */
export function merito(S) {
  const d = S.conti.danni ?? {}, tot = Object.values(d).reduce((a, b) => a + b, 0)
  if (!tot) return null
  const quota = k => Math.round((d[k] ?? 0) / tot * 100)
  const t = S.torri.filter(q => d[q.id]).sort((a, b) => d[b.id] - d[a.id])[0]
  return { torre: t && { t, quota: quota(t.id) }, capo: quota('C'), leve: quota('leva'), trappole: quota('trappole') }
}
