export interface Shadow {
  readonly left: number
  readonly top: number
  readonly width: number
  readonly height: number
}

export const SHADOW_NOTE =
  'pointer-events-none absolute z-10 -rotate-20 rounded-pill bg-foreground/30'

export function ShadowNote({ at: { left, top, width, height } }: { at: Shadow }) {
  return (
    <span
      aria-hidden
      data-slot="shadow-note"
      className={SHADOW_NOTE}
      style={{ left, top, width, height }}
    />
  )
}
