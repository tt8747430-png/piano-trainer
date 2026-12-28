import { createContext } from 'react'

interface PageToolbarSlots {
  readonly foot: HTMLElement | null
  readonly header: HTMLElement | null
  readonly placeHeader: (header: HTMLElement | null) => (() => void) | undefined
  readonly measureFoot: () => void
}

export const NO_PAGE_TOOLBAR_HOST: PageToolbarSlots = {
  foot: null,
  header: null,
  placeHeader: () => undefined,
  measureFoot: () => undefined,
}

export const PageToolbarContext = createContext(NO_PAGE_TOOLBAR_HOST)
