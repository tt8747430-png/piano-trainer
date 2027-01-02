import { prepareOpening } from '@piano/ui/music'
import { incipitOf } from './incipit'
import { catalogEntries } from './selectors'
import { isPiece } from './types'
import { whenQuiet } from '@/shared/lib'

let readying = false

export async function readyCovers(wanted: () => boolean): Promise<void> {
  if (readying) return
  readying = true
  try {
    for (const piece of catalogEntries().filter(isPiece)) {
      await whenQuiet()
      if (!wanted()) return
      await prepareOpening(incipitOf(piece))
    }
  } finally {
    readying = false
  }
}
