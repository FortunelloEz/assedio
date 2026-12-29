// I giuramenti: due in battaglia. Ognuno dà e toglie, così cambia il modo di giocare e non la forza.
// `k` sono i moltiplicatori letti dal motore; quelli con «+» si sommano.
export const GIURAMENTI = [
  { id: 'spada', stelle: 3, nome: 'Spada giurata', da: 'Il Comandante ha metà vita e metà danno in più', toglie: '40 monete in meno all’inizio', k: { 'vita.comandante': 1.5, 'danno.comandante': 1.5, '+oro': -40 } },
  { id: 'decima', stelle: 6, nome: 'La decima', da: '12 monete in più a ogni ondata', toglie: 'Tre mura in meno', k: { '+rendita': 12, '+mura': -3 } },
  { id: 'mastri', stelle: 9, nome: 'Mastri d’assedio', da: 'I trabucchi tirano anche da vicino, col 15% di danno in più', toglie: 'Vedono il 10% meno lontano', k: { minimo: 0, 'danno.mangano': 1.15, 'raggio.mangano': 0.9 } },
  { id: 'falco', stelle: 12, nome: 'Occhio lungo', da: 'Gli arcieri vedono il 15% più lontano', toglie: 'Tirano il 10% più piano', k: { 'raggio.arcieri': 1.15, 'cadenza.arcieri': 1.1 } },
  { id: 'pochi', stelle: 16, nome: 'Pochi ma buoni', da: 'Le squadre hanno il 70% di vita e danno in più', toglie: 'Un uomo in meno per squadra', k: { 'vita.soldati': 1.7, 'danno.soldati': 1.7, '+soldati': -1 } },
  { id: 'inverno', stelle: 20, nome: 'Figli del freddo', da: 'La brina rallenta un quinto in più', toglie: 'Costa un quarto in più', k: { lento: 1.2, 'costo.brina': 1.25 } },
  { id: 'genio', stelle: 25, nome: 'Mastri di leva', da: 'Le leve tornano pronte un terzo prima', toglie: 'Tutto costa il 5% in più', k: { leva: 0.67, costo: 1.05 } },
  { id: 'pietra', stelle: 30, nome: 'Ultima pietra', da: 'Con quattro mura o meno, le torri fanno un terzo di danno in più', toglie: 'Due mura in meno', k: { ultima: 1.33, '+mura': -2 } },
]
export const MAX_GIURAMENTI = 2
/** Di ferro le mura sono una sola: chi paga in mura non pagherebbe niente. */
export const ammesso = (g, modo) => modo !== 'ferro' || !(g.k['+mura'] < 0)
export const giuramento = id => GIURAMENTI.find(g => g.id === id)
