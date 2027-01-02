import { Link } from '@tanstack/react-router'
import { Users } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { PublicEntry } from '@/shared/api/public-library'
import { nameOrder } from '@/shared/lib'
import { queryMatcher, useLocale } from '@piano/ui/lib'
import { Avatar, Button, Row, StatusMessage } from '@piano/ui'

interface Person {
  readonly id: string
  readonly name: string
  readonly picture: string | null
  readonly songs: number
}

function peopleOf(
  entries: readonly PublicEntry[],
  compare: (a: string, b: string) => number,
): readonly Person[] {
  const people = new Map<string, Person>()
  for (const entry of entries) {
    if (!entry.authorName) continue
    const had = people.get(entry.authorId)
    people.set(entry.authorId, {
      id: entry.authorId,
      name: entry.authorName,
      picture: had?.picture ?? entry.authorAvatar,
      songs: (had?.songs ?? 0) + 1,
    })
  }
  return [...people.values()].sort((a, b) => b.songs - a.songs || compare(a.name, b.name))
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
  const { t } = useTranslation(['songs', 'common'])
  const wanted = query.trim()
  const everyone = peopleOf(entries, nameOrder(useLocale()))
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
            <Button tone="outline" onClick={onClear} size="large">
              {t('common:clearSearch')}
            </Button>
          ) : undefined
        }
      />
    )
  return (
    <ul aria-label={t('explore.people')} className="grid items-start gap-3 lg:grid-cols-2">
      {people.map((person) => (
        <li key={person.id} className="card min-w-0">
          <Row
            as="link"
            size="place"
            title={person.name}
            detail={t('explore.songCount', { count: person.songs })}
            lead={<Avatar name={person.name} picture={person.picture} size="large" />}
            render={
              <Link
                to="/songs"
                search={(was) => ({
                  ...was,
                  kind: 'songs',
                  cat: 'all',
                  q: '',
                  key: 'any',
                  by: person.id,
                  byName: person.name,
                })}
                replace
              />
            }
          />
        </li>
      ))}
    </ul>
  )
}
