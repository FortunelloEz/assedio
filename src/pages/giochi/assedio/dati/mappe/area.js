// Quanto è grande una mappa, in caselle. L'origine non si muove mai: il castello sta sempre in (4,5 ; 12,1) e le mappe grandi crescono ai lati e in alto.
const BASE = { x0: 0, x1: 9, y0: 0, y1: 13 }
export const areaDi = M => M.area ?? BASE
