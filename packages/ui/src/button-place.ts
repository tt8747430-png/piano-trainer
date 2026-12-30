import { createContext } from 'react'

export type ButtonPlace =
  | 'page'
  | 'row'
  | 'tile'
  | 'header'
  | 'tools'
  | 'foot'
  | 'side'
  | 'score-bar'
  | 'player-laptop'
  | 'player-phone'

export const ButtonPlaceContext = createContext<ButtonPlace>('page')

const IN_BAR: ReadonlySet<ButtonPlace> = new Set(['tools', 'player-laptop'])

export const inBar = (place: ButtonPlace): boolean => IN_BAR.has(place)
