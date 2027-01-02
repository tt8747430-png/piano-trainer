import { PRACTICE_GROUPS } from '@/shared/practice-pages'
import { ItemPicture, PAGE_TILES, type Tile } from '@piano/ui/music'
import { useRouter } from '@tanstack/react-router'
import { useCallback, useState, type ReactElement } from 'react'
import { useTranslation } from 'react-i18next'
import { useStore } from 'zustand'
import { selectRecentSearches } from '@/entities/views'
import { forgetSearches, rememberSearch } from '@/features/preferences'
import { pieceById } from '@/entities/piece'
import { stepLink } from '@/entities/step'
import { localText } from '@/shared/i18n'
import { useLocale } from '@piano/ui/lib'
import { type Up } from '@/shared/lib'
import { chordPlayed, chordSymbol, note, printedSymbol, type Key } from '@piano/music'
import { Button, SearchWindow, StatusMessage, type SearchedGroup } from '@piano/ui'
import { searchIndex, typedEntry, type IndexEntry, type IndexTarget } from '../model/index-entries'
import { paletteGroups } from '../model/palette-groups'
import { withChord, withoutLast, type SearchQuery } from '../model/played-query'
import { exploreLink, targetLink } from '../model/target-link'
import { useIndex, useIndexNames } from '../model/use-index'
import { useStepTitle } from '@/entities/course'
import { isMidiConnected, useChordsPlayedIn, useMidiConnection } from '@/features/playback'
import { continueVerb, useContinueStep } from '@/features/progress'
import { PieceCover, PlaylistCover } from '@/entities/library'

const C_MAJOR: Key = { tonic: note('C'), minor: false }
const SUGGESTED_PAGES = ['chords', 'metronome'] as const

const tilePicture = ({ icon, paint, picture }: Tile) => (
  <ItemPicture picture={{ kind: 'icon', icon, paint, picture }} size="row" />
)

function pictureOf(target: IndexTarget): ReactElement {
  switch (target.opens) {
    case 'piece':
      return <PieceCover entry={target.entry} size="row" />
    case 'playlist':
      return <PlaylistCover playlist={target.playlist} size="row" />
    default:
      return tilePicture(targetLink(target).tile)
  }
}

const result = (entry: IndexEntry, archived: string) => ({
  id: entry.id,
  label: entry.kind === 'chords' ? printedSymbol(entry.title) : entry.title,
  detail: entry.detail,
  note: entry.target.opens === 'piece' && entry.target.archived ? archived : undefined,
  link: targetLink(entry.target).link,
  picture: pictureOf(entry.target),
})

export function SearchPalette({ initial, onClose }: { initial: string; onClose: () => void }) {
  const { t } = useTranslation(['search', 'common', 'learn', 'practice', 'songs'])
  const locale = useLocale()
  const router = useRouter()
  const { views } = router.options.context
  const recent = useStore(views, selectRecentSearches)
  const next = useContinueStep()
  const stepTitle = useStepTitle()
  const names = useIndexNames()
  const index = useIndex(names)
  const connected = isMidiConnected(useMidiConnection().connection)
  const [query, setQuery] = useState<SearchQuery>({ text: initial, played: false })
  useChordsPlayedIn({
    on: true,
    alone: true,
    onChord: (keys) => {
      const chord = chordPlayed(keys, C_MAJOR)
      if (chord) setQuery((now) => withChord(now, chordSymbol(chord)))
    },
    onTakeBack: () => setQuery(withoutLast),
  })
  const go = useCallback(
    (link: Up, query?: string) => () => {
      if (query) rememberSearch(views, query)
      void router.navigate(link)
    },
    [router, views],
  )
  const groups = useCallback(
    (query: string): readonly SearchedGroup[] => {
      if (query !== '')
        return paletteGroups(searchIndex(index, query, typedEntry(query, names)), query).map(
          (group) => ({
            title: t(`groups.${group.id}`),
            items: group.entries.map((entry) => {
              const found = result(entry, t('archived'))
              return { ...found, run: go(found.link, query) }
            }),
          }),
        )
      const piece = next?.step.kind === 'piece' ? pieceById(next.step.pieceId) : undefined
      const link = !next
        ? undefined
        : next.step.kind === 'piece'
          ? piece && targetLink({ opens: 'piece', entry: piece, archived: false }).link
          : stepLink(next.step, 'course' in next ? next.course.id : undefined)
      const goOn =
        next && link
          ? [
              {
                id: 'continue',
                label: stepTitle(next.step).primary,
                detail: `${t(`learn:${continueVerb(next)}`)} · ${localText(
                  ('course' in next ? next.course : next.journey).title,
                  locale,
                )}`,
                run: go(link),
                picture:
                  next.step.kind === 'piece' && piece ? (
                    <PieceCover entry={piece} size="row" />
                  ) : (
                    tilePicture(PAGE_TILES.lesson)
                  ),
              },
            ]
          : []
      const pages = SUGGESTED_PAGES.flatMap((page) =>
        index.filter((entry) => entry.target.opens === 'page' && entry.target.page === page),
      ).map((entry) => {
        const page = entry.target.opens === 'page' ? entry.target.page : undefined
        const group = PRACTICE_GROUPS.find((each) => page && each.pages.some((one) => one === page))
        const found = result(entry, t('archived'))
        return {
          ...found,
          run: go(found.link),
          detail: group
            ? `${t('groups.practice')} · ${t(`practice:groups.${group.id}`)}`
            : undefined,
        }
      })
      return [{ title: t('suggested'), items: [...goOn, ...pages] }]
    },
    [next, stepTitle, index, names, go, t, locale],
  )

  return (
    <SearchWindow
      open
      onOpenChange={(open) => (open ? undefined : onClose())}
      title={t('common:searchEverything')}
      placeholder={t(connected ? 'placeholderPlay' : 'placeholder')}
      query={query.text}
      onQuery={(text) => setQuery({ text, played: false })}
      groups={groups}
      recent={{ searches: recent, onForget: () => forgetSearches(views) }}
      empty={(query) => (
        <StatusMessage
          kind="no-match"
          title={t('none', { query })}
          description={t('noneHint')}
          action={
            <Button
              tone="outline"
              size="large"
              onClick={() => {
                onClose()
                go(exploreLink(query), query)()
              }}
            >
              {t('songs:found.searchExplore', { query })}
            </Button>
          }
        />
      )}
    />
  )
}
