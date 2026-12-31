const TILE_REM = 15
const GAP_REM = 0.75

export const TILE_COLUMNS = `repeat(auto-fill, minmax(${TILE_REM}rem, 1fr))`

export function tilesInARow(width: number): number {
  const rem = Number.parseFloat(getComputedStyle(document.documentElement).fontSize)
  return Math.max(1, Math.floor((width / rem + GAP_REM) / (TILE_REM + GAP_REM)))
}
