import { type SongsHome } from '../model/explore-view'
import { useExploreBrowse } from '../model/use-explore-browse'

export function useExploreFeed(home: SongsHome) {
  const sort = home.shelf || 'new'
  const { browse, retry } = useExploreBrowse(
    home.kind === 'people'
      ? { cat: 'all', sort, q: '' }
      : { cat: home.cat, by: home.by, sort, q: home.q },
  )
  return { browse, retry, entries: browse.kind === 'found' ? browse.entries : [] }
}
