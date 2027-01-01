import { say } from '@piano/ui'
import type { ExampleRefusal, KeptExample } from './example-music'

export function createRefusalSayer(
  wordsFor: (refused: ExampleRefusal) => string,
): (kept: KeptExample) => void {
  let before: ExampleRefusal | null = null
  let takeBack: (() => void) | undefined
  return ({ block, refused }) => {
    if (refused === null) takeBack?.()
    else if (block === null || refused !== before)
      say(wordsFor(refused), undefined, undefined, (close) => {
        takeBack = close
        return () => {
          if (takeBack === close) takeBack = undefined
        }
      })
    before = refused
  }
}
