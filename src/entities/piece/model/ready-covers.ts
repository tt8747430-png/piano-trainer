import { prepareOpening } from '@piano/ui/music'
import { incipitOf } from './incipit'
import { catalogEntries } from './selectors'
import { isPiece } from './types'
import { whenQuiet } from '@/shared/lib'

export async function readyCovers(): Promise<void> {
  for (const piece of catalogEntries().filter(isPiece)) {
    await whenQuiet()
    await prepareOpening(incipitOf(piece))
  }
}
