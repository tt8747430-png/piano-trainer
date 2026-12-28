import { createContext } from 'react'

export type ButtonPlace =
  | 'page'
  | 'row'
  | 'tile'
  | 'header'
  | 'ribbon'
  | 'foot'
  | 'side'
  | 'score-bar'
  | 'player-laptop'
  | 'player-phone'

export const ButtonPlaceContext = createContext<ButtonPlace>('page')
