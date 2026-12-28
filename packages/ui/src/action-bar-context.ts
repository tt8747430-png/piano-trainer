import { createContext } from 'react'

interface ActionBarSlots {
  readonly foot: HTMLElement | null
  readonly header: HTMLElement | null
  readonly placeHeader: (header: HTMLElement | null) => (() => void) | undefined
  readonly measureFoot: () => void
}

export const NO_ACTION_BAR_HOST: ActionBarSlots = {
  foot: null,
  header: null,
  placeHeader: () => undefined,
  measureFoot: () => undefined,
}

export const ActionBarContext = createContext(NO_ACTION_BAR_HOST)
