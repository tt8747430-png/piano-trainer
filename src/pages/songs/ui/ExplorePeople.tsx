import { Link } from '@tanstack/react-router'
import { Users } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { PublicEntry } from '@/shared/api/public-library'
import { queryMatcher } from '@piano/ui/lib'
import { Avatar, OpensPageChevron, StatusMessage } from '@piano/ui'
import { Button } from '@piano/ui/primitives/button'

interface Person {
  readonly name: string
  readonly picture: string | null
  readonly songs: number
}

function peopleOf(entries: readonly PublicEntry[]): readonly Person[] {
  const people = new Map<string, Person>()
  for (const entry of entries) {
    if (!entry.authorName) continue
    const had = people.get(entry.authorName)
    people.set(entry.authorName, {
      name: entry.authorName,
      picture: had?.picture ?? entry.authorAvatar,
      songs: (had?.songs ?? 0) + 1,
    })
  }
  return [...people.values()].sort((a, b) => b.songs - a.songs || a.name.localeCompare(b.name))
}

export function ExplorePeople({
  entries,
  query,
  onClear,
}: {
  entries: readonly PublicEntry[]
  query: string
  onClear: () => void
}) {
  const { t } = useTranslation('songs')
  const wanted = query.trim()
  const everyone = peopleOf(entries)
  const people = everyone.filter(queryMatcher(everyone, (person) => [person.name], wanted))
  if (people.length === 0)
    return (
      <StatusMessage
        kind={wanted ? 'no-match' : 'empty'}
        icon={wanted ? undefined : Users}
        title={wanted ? t('explore.noPeople', { query: query.trim() }) : t('explore.noPeopleYet')}
        description={wanted ? undefined : t('explore.noPeopleYetLine')}
        action={
          wanted ? (
            <Button size="lg" variant="outline" onClick={onClear}>
              {t('explore.clear')}
            </Button>
          ) : undefined
        }
      />
    )
  return (
    <ul aria-label={t('explore.people')} className="grid items-start gap-3 lg:grid-cols-2">
      {people.map((person) => (
        <li key={person.name} className="min-w-0">
          <Link
            to="/songs"
            search={(was) => ({
              ...was,
              kind: 'songs',
              cat: 'all',
              q: '',
              key: 'any',
              by: person.name,
            })}
            replace
            className="card flex min-h-18 items-center gap-4 py-3 pr-3 pl-3.5 transition-colors duration-quick hover:duration-0 ease-out hover:bg-muted"
          >
            <Avatar name={person.name} picture={person.picture} size="person" />
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="truncate text-lg font-semibold">{person.name}</span>
              <span className="text-sm text-muted-foreground">
                {t('explore.songCount', { count: person.songs })}
              </span>
            </span>
            <OpensPageChevron />
          </Link>
        </li>
      ))}
    </ul>
  )
}
