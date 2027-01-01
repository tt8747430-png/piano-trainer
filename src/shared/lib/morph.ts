import { flushSync } from 'react-dom'
import { dataHook, motionReduced } from '@piano/ui/lib'

const MORPH_HOOK = dataHook('morph')
const MORPHING_HOOK = dataHook('morphing')

let latest: ViewTransition | null = null

export function morph(change: () => void, way: string): void {
  if (!('startViewTransition' in document) || motionReduced()) {
    change()
    return
  }
  const root = document.documentElement
  root.setAttribute(MORPH_HOOK.attribute, way)
  root.setAttribute(MORPHING_HOOK.attribute, '')
  const transition = document.startViewTransition(() => flushSync(change))
  latest = transition
  transition.ready.catch(() => undefined)
  void transition.finished.finally(() => {
    if (latest !== transition) return
    root.removeAttribute(MORPHING_HOOK.attribute)
    root.removeAttribute(MORPH_HOOK.attribute)
  })
}
