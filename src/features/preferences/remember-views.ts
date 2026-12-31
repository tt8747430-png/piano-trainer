import { MOST_RECENT_SEARCHES, type ViewsStore, sameView, viewOf, withView } from '@/entities/views'

export function forgetSearches(store: ViewsStore): void {
  if (store.getState().searchRecent.length > 0) store.setState({ searchRecent: [] })
}

export function rememberSearch(store: ViewsStore, query: string): void {
  const words = query.trim()
  if (words === '') return
  const same = words.toLocaleLowerCase()
  const { searchRecent } = store.getState()
  if (searchRecent[0] === words) return
  store.setState({
    searchRecent: [
      words,
      ...searchRecent.filter((each) => each.toLocaleLowerCase() !== same),
    ].slice(0, MOST_RECENT_SEARCHES),
  })
}

const NEVER = new Set(['loop', 'step', 'click', 'keys'])

export function rememberView(store: ViewsStore, path: string, search: object): void {
  const view = viewOf(Object.fromEntries(Object.entries(search)), NEVER)
  const { views } = store.getState()
  const remembered = views[path]
  const latest = Object.keys(views).at(-1) === path
  if (remembered && sameView(remembered, view) && latest) return
  store.setState({ views: withView(views, path, view) })
}
