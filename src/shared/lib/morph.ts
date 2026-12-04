import { flushSync } from 'react-dom'
import { motionReduced } from './use-media-query'

export function morph(change: () => void, way?: string): void {
  if (!('startViewTransition' in document) || motionReduced()) {
    change()
    return
  }
  const root = document.documentElement
  if (way) root.dataset['morph'] = way
  root.dataset['morphing'] = ''
  const transition = document.startViewTransition(() => flushSync(change))
  void transition.finished.finally(() => {
    delete root.dataset['morphing']
    if (root.dataset['morph'] === way) delete root.dataset['morph']
  })
}
