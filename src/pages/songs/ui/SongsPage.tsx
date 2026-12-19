import { useSearch } from '@tanstack/react-router'
import { ExploreScreen } from './ExploreScreen'
import { LibraryScreen } from './LibraryScreen'
import { SongsOverview } from './SongsOverview'

export function SongsPage() {
  const search = useSearch({ from: '/shell/songs' })
  if (search.view === 'explore') return <ExploreScreen home={search} />
  return <SongsOverview />
}

export function AllSongsPage() {
  const search = useSearch({ from: '/shell/songs/all' })
  return (
    <LibraryScreen playlist={null} filter={search} all={search.favourites ? 'favourites' : 'all'} />
  )
}
