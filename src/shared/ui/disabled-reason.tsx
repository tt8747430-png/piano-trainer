import { useId, type ReactNode } from 'react'

export function useDisabledReason(
  disabled: boolean,
  reason: string | undefined,
): { props: { title?: string; 'aria-describedby'?: string }; note: ReactNode } {
  const id = useId()
  const why = disabled ? reason : undefined
  if (!why) return { props: {}, note: null }
  return {
    props: { title: why, 'aria-describedby': id },
    note: (
      <span id={id} hidden>
        {why}
      </span>
    ),
  }
}
