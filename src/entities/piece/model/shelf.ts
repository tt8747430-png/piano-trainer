import type { Entry } from './types'

type Shelf = 'songs' | 'practice'

export function shelfOf(kind: Entry['kind']): Shelf {
  switch (kind) {
    case 'song':
    case 'listing':
      return 'songs'
    case 'study':
      return 'practice'
  }
}
