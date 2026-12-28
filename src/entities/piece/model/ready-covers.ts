import { prepareOpening } from '@piano/ui/music'
import { incipitOf } from './incipit'
import { catalogEntries } from './selectors'
import { isPiece } from './types'

const BETWEEN_COVERS_MS = 30

export async function readyCovers(): Promise<void> {
  for (const piece of catalogEntries().filter(isPiece)) {
    await prepareOpening(incipitOf(piece))
    await new Promise((resolve) => setTimeout(resolve, BETWEEN_COVERS_MS))
  }
}
