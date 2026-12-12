import { sameView, viewOf, withView, type ViewsStore } from '@/entities/views'

const NEVER = new Set(['loop', 'step', 'click', 'keys'])

export function rememberView(store: ViewsStore, path: string, search: object): void {
  const view = viewOf(Object.fromEntries(Object.entries(search)), NEVER)
  const { views } = store.getState()
  const remembered = views[path]
  const latest = Object.keys(views).at(-1) === path
  if (remembered && sameView(remembered, view) && latest) return
  store.setState({ views: withView(views, path, view) })
}
