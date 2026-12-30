import { PRACTICE_GROUPS, PRACTICE_PAGES, type PracticePageId } from '@/shared/practice-pages'
import { ItemPicture, PAGE_TILES } from '@piano/ui/music'
import { useRouter } from '@tanstack/react-router'
import { useCallback, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useStore } from 'zustand'
import { selectRecentSearches } from '@/entities/views'
import { forgetSearches, rememberSearch } from '@/features/preferences'
import { pieceById } from '@/entities/piece'
import { selectLearned, useProgress } from '@/entities/progress'
import { stepLink } from '@/entities/step'
import { localText } from '@/shared/i18n'
import { useLocale } from '@piano/ui/lib'
import { type Up } from '@/shared/lib'
import { printedSymbol } from '@piano/music'
import { Button, SearchWindow, StatusMessage, type SearchedGroup } from '@piano/ui'
import { searchIndex, typedEntry, type IndexEntry, type IndexTarget } from '../model/index-entries'
import { paletteGroups } from '../model/palette-groups'
import { exploreLink, targetLink } from '../model/target-link'
import { useIndex, useIndexNames } from '../model/use-index'
import { useStepTitle } from '@/entities/course'
import { continuePlace, continueVerb, useContinueStep } from '@/features/progress'
import { PieceCover, PlaylistCover } from '@/entities/library'

const SUGGESTED_PAGES = ['chords', 'metronome'] as const

const LESSON_TILE = <ItemPicture picture={{ kind: 'icon', ...PAGE_TILES.lesson }} size="row" />

const pageTile = (page: PracticePageId) => (
  <ItemPicture picture={{ kind: 'icon', ...PRACTICE_PAGES[page].tile }} size="row" />
)

function pictureOf(target: IndexTarget): ReactNode {
  switch (target.opens) {
    case 'piece':
      return <PieceCover entry={target.entry} size="row" />
    case 'playlist':
      return <PlaylistCover playlist={target.playlist} size="row" />
    case 'lesson':
    case 'course-lesson':
      return LESSON_TILE
    case 'course':
      return <ItemPicture picture={{ kind: 'icon', ...PAGE_TILES.course }} size="row" />
    case 'page':
      return pageTile(target.page)
    case 'chord':
      return pageTile('chords')
    case 'scale':
      return pageTile('scales')
    case 'interval':
      return pageTile('intervals')
    case 'progression':
    case 'typed-line':
      return pageTile('progressions')
    case 'pattern':
      return pageTile('accompaniment')
    case 'term':
      return (
        <ItemPicture
          picture={{
            kind: 'icon',
            icon: PAGE_TILES.glossary.icon,
            paint: PAGE_TILES.glossary.paint,
          }}
          size="row"
        />
      )
    case 'setting':
      return (
        <ItemPicture
          picture={{ kind: 'icon', icon: target.page.icon, paint: target.page.paint }}
          size="row"
        />
      )
    case 'exercise':
      return pageTile('exercises')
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
  const { t } = useTranslation(['search', 'learn', 'practice', 'songs'])
  const locale = useLocale()
  const router = useRouter()
  const { views } = router.options.context
  const recent = useStore(views, selectRecentSearches)
  const learned = useProgress(selectLearned)
  const next = useContinueStep()
  const stepTitle = useStepTitle()
  const names = useIndexNames()
  const index = useIndex(names)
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
          : stepLink(next.step)
      const place = next && continuePlace(next, learned)
      const goOn =
        next && link && place
          ? [
              {
                id: 'continue',
                label: stepTitle(next.step).primary,
                detail: `${t(`learn:${continueVerb(next, learned)}`)} · ${
                  'n' in place
                    ? t(`learn:${place.words}`, { n: place.n, count: place.count })
                    : localText(('course' in next ? next.course : next.journey).title, locale)
                }`,
                run: go(link),
                picture:
                  next.step.kind === 'piece' && piece ? (
                    <PieceCover entry={piece} size="row" />
                  ) : (
                    LESSON_TILE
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
    [learned, next, stepTitle, index, names, go, t, locale],
  )

  return (
    <SearchWindow
      open
      onOpenChange={(open) => (open ? undefined : onClose())}
      title={t('title')}
      placeholder={t('placeholder')}
      start={initial}
      groups={groups}
      recent={{ searches: recent, onForget: () => forgetSearches(views) }}
      empty={(query) => (
        <StatusMessage
          kind="no-match"
          title={t('none', { query })}
          description={t('noneHint')}
          action={
            <Button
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
