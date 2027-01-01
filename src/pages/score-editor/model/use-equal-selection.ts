import { useRef } from 'react'

export function useEqualSelection<State, Selected>(
  select: (state: State) => Selected,
): (state: State) => Selected {
  const held = useRef<{ readonly key: string; readonly selected: Selected } | null>(null)
  return (state) => {
    const selected = select(state)
    const key = JSON.stringify(selected)
    if (held.current?.key !== key) held.current = { key, selected }
    return held.current.selected
  }
}
