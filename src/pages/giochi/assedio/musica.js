// Un liuto lento sul tavolo, e i tamburi quando si combatte. Nasce sul momento, una battuta alla volta.
import { apri, banco, colpo, nota } from './suoni'

const SCALA = [146.83, 164.81, 174.61, 196, 220, 233.08, 261.63, 293.66, 329.63, 349.23]
const BASSI = [[73.42, 0], [87.31, 2], [65.41, 1], [73.42, 0], [98, 3], [87.31, 2], [110, 4], [73.42, 0]]
const FRASI = [[0, 2, 4, 7], [4, 3, 2, 0], [2, 4, 5, 4], [7, 6, 4, 2], [0, 4, 3, 2], [9, 7, 6, 4]]
let timer = null, battuta = 0, guerra = false, voluta = false
const BATTUTA = 3.2

function suonaBattuta() {
  const b = banco()
  if (!b || document.hidden || b.ctx.state !== 'running') return
  const [basso, su] = BASSI[battuta % BASSI.length], frase = FRASI[(battuta * 5 + Math.floor(battuta / 4)) % FRASI.length], M = b.musica
  nota(basso, 0, BATTUTA * 1.05, 0.5, 'triangle', basso, M, 0.3); nota(basso * 1.5, 0, BATTUTA, 0.13, 'sine', basso * 1.5, M, 0.6)
  frase.forEach((g, i) => { if ((battuta + i) % 5 === 4) return; const f = SCALA[(g + su) % SCALA.length], t = i * BATTUTA / 4 + (i % 2) * 0.05; nota(f, t, 1.3, 0.34, 'triangle', f, M, 0.004); nota(f * 2, t, 0.5, 0.09, 'sine', f * 2, M, 0.004) })
  if (guerra) for (const [t, k] of [[0, 1], [0.6, 0.45], [0.8, 0.7], [1.6, 1], [2.2, 0.45], [2.4, 0.7], [2.8, 0.6]]) { nota(82 * (k > 0.9 ? 1 : 1.3), t, 0.28, 0.8 * k, 'sine', 42, M); colpo(t, 0.09, 0.4 * k, 210, 0.8, M) }
  battuta++
}
export function musica({ accesa, inGuerra = false }) {
  guerra = inGuerra
  if (accesa === voluta) return
  voluta = accesa
  clearInterval(timer); timer = null
  if (!accesa) return
  // Il browser fa suonare solo dopo un tocco: la prima battuta aspetta quello.
  const parti = () => { if (!voluta || timer) return; try { if (!apri()) return } catch { return } setTimeout(suonaBattuta, 120); timer = setInterval(suonaBattuta, BATTUTA * 1000) }
  if (navigator.userActivation?.hasBeenActive) parti(); else window.addEventListener('pointerdown', parti, { once: true })
}
