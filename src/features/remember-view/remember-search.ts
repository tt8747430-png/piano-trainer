import { MOST_RECENT_SEARCHES, type ViewsStore } from '@/entities/views'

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
