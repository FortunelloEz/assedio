export const STILE_ANNULLA = { link: 'as-link', riquadro: 'as-riquadro', domanda: 'as-nota', no: 'as-btn as-btn-legno', si: 'as-btn as-btn-rosso' }
/** Il nome con cui si chiede il ritratto di una torre. */
export const UOMO = { fanti: 'guardia', fantia: 'picchiere', fantib: 'spadone', scudati: 'scudiero', tiratori: 'tiratore', spedalieri: 'suora', spedalierib: 'sacerdote', reali: 'reale', scorta: 'reale', reclute: 'recluta', masnada: 'bandito', convertiti: 'convertito' }
export const chiaveTorre = (tipo, liv = 1, ramo = null) => (UOMO[tipo] ? `mini:${UOMO[`${tipo}${ramo ?? ''}`] ?? UOMO[tipo]}` : `torre:${tipo}:${liv}:${ramo ?? ''}`)
