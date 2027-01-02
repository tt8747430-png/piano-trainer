import { warmEngraver } from './verovio/engine'

export const loadEngravedScore = () => {
  warmEngraver()
  return import('./EngravedScore')
}

export const loadOpenings = () => {
  warmEngraver()
  return import('./opening-picture')
}
