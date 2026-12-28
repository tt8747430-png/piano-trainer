import { useImperativeHandle, useState, type Ref } from 'react'
import type { Shadow } from '../model/shadow-note'

const LEDGER = 1.4

export function ShadowNote({ at: { ledgers, width, ...box } }: { at: Shadow }) {
  return (
    <span
      aria-hidden
      data-slot="shadow-note"
      className="pointer-events-none absolute z-raised text-foreground/30"
      style={{ ...box, width }}
    >
      {ledgers.map((top) => (
        <span
          key={top}
          data-slot="shadow-ledger"
          className="absolute h-px -translate-y-1/2 bg-foreground/60"
          style={{ top, left: ((1 - LEDGER) * width) / 2, width: LEDGER * width }}
        />
      ))}
      <span className="absolute inset-0 -rotate-20 rounded-control bg-current" />
    </span>
  )
}

export interface PointerShadowHandle {
  readonly show: (shadow: Shadow | null) => void
}

export function PointerShadow({ ref }: { ref: Ref<PointerShadowHandle> }) {
  const [at, show] = useState<Shadow | null>(null)
  useImperativeHandle(ref, () => ({ show }), [])
  return at ? <ShadowNote at={at} /> : null
}
