import { createContext } from 'react'

export type ButtonPlace =
  'page' | 'row' | 'header' | 'ribbon' | 'foot' | 'side' | 'player-laptop' | 'player-phone'

export const ButtonPlaceContext = createContext<ButtonPlace>('page')
