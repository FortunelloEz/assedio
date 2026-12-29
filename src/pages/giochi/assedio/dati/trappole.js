// Le trappole: si mettono sulla strada, scattano da sole e si consumano. Il danno cresce con la vita dei nemici, così valgono anche tardi.
export const TRAPPOLE = {
  pali: { nome: 'Fossa coi pali', corto: 'Fossa', costo: 40, cariche: 6, danno: 85, presa: 0.42, fa: 'Ferisce e blocca un nemico alla volta, sei volte', contro: 'I cavalieri ci lasciano il cavallo: prendono il triplo.' },
  pece: { nome: 'Pece', corto: 'Pece', costo: 50, cariche: 3, brucia: 26, area: 0.95, dura: 4.5, presa: 0.6, fa: 'S’incendia sotto un gruppo, tre volte', contro: 'Aspetta che ci siano almeno tre nemici, o uno grosso.' },
}
export const MASSIMO_TRAPPOLE = 6
