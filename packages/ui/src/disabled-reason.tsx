import { useId, type ReactNode } from 'react'

export function useDisabledReason(reason: string | undefined): {
  props: { title?: string; 'aria-describedby'?: string }
  note: ReactNode
} {
  const id = useId()
  if (!reason) return { props: {}, note: null }
  return {
    props: { title: reason, 'aria-describedby': id },
    note: (
      <span id={id} hidden>
        {reason}
      </span>
    ),
  }
}
