import { createContext } from 'react'

export type ActionBarPlace = 'header' | 'foot' | 'side'

export const ActionBarPlaceContext = createContext<ActionBarPlace>('foot')

interface ActionBarSlots {
  readonly foot: HTMLElement | null
  readonly header: HTMLElement | null
  readonly placeHeader: (header: HTMLElement | null) => (() => void) | undefined
}

export const NO_ACTION_BAR_HOST: ActionBarSlots = {
  foot: null,
  header: null,
  placeHeader: () => undefined,
}

export const ActionBarContext = createContext(NO_ACTION_BAR_HOST)
