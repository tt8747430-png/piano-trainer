import type { CSSProperties } from 'react'

export const fitStyle = (zoom: number): (CSSProperties & { '--fit': number }) | undefined =>
  zoom < 1 ? { zoom, '--fit': zoom } : undefined
