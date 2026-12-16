import { flushSync } from 'react-dom'
import { dataHook } from './data-hook'
import { motionReduced } from './use-media-query'

const MORPH_HOOK = dataHook('morph')
const MORPHING_HOOK = dataHook('morphing')

export function morph(change: () => void, way?: string): void {
  if (!('startViewTransition' in document) || motionReduced()) {
    change()
    return
  }
  const root = document.documentElement
  if (way) root.setAttribute(MORPH_HOOK.attribute, way)
  root.setAttribute(MORPHING_HOOK.attribute, '')
  const transition = document.startViewTransition(() => flushSync(change))
  void transition.finished.finally(() => {
    root.removeAttribute(MORPHING_HOOK.attribute)
    if (way && root.matches(MORPH_HOOK.is(way))) root.removeAttribute(MORPH_HOOK.attribute)
  })
}
