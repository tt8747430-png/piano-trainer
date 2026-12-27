import type { SongLayouts } from './types'
import type { LayoutFormat } from './piece-layout'

export function everyFormat(
  { score, parts, custom }: SongLayouts,
  change: (format: LayoutFormat) => LayoutFormat,
): SongLayouts {
  return {
    ...(score ? { score: change(score) } : {}),
    ...(parts
      ? {
          parts: Object.fromEntries(
            Object.entries(parts).map(([id, format]) => [id, change(format)]),
          ),
        }
      : {}),
    ...(custom
      ? {
          custom: custom.map((layout) =>
            layout.format ? { ...layout, format: change(layout.format) } : layout,
          ),
        }
      : {}),
  }
}
