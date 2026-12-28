import type { Ref } from 'react'
import { useKeyboardTop } from '@/shared/lib'

export function KeyboardAnchor({ ref }: { ref: Ref<HTMLDivElement> }) {
  const top = useKeyboardTop()
  return (
    <div
      ref={ref}
      aria-hidden
      style={top === null ? { bottom: 0 } : { top }}
      className="pointer-events-none fixed inset-x-0 h-0"
    />
  )
}
