import { PRACTICE_GROUPS, PRACTICE_PAGES, type PracticePageId } from '@/shared/practice-pages'
import { PAGE_TILES } from '@piano/ui/music'
import { useRouter } from '@tanstack/react-router'
import { Book } from 'lucide-react'
import { useDeferredValue, useMemo, useState, type ReactNode } from 'react'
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
import {
  Button,
  IconTile,
  SearchWindow,
  StatusMessage,
  type SearchedGroup,
  type SearchedItem,
} from '@piano/ui'
import { searchIndex, typedEntry, type IndexEntry, type IndexTarget } from '../model/index-entries'
import { paletteGroups } from '../model/palette-groups'
import { targetLink } from '../model/target-link'
import { useIndex, useIndexNames } from '../model/use-index'
import { useStepTitle } from '@/entities/course'
import { continuePlace, continueStep, continueVerb } from '@/features/progress'
import { PieceCover } from '@/entities/library'

interface Option extends SearchedItem {
  readonly link: Up
}

interface Section extends SearchedGroup {
  readonly items: readonly Option[]
}

const SUGGESTED_PAGES = ['chords', 'metronome'] as const

const LESSON_TILE = (
  <span
    aria-hidden
    className="grid size-11 shrink-0 place-items-center rounded-control bg-card text-foreground ring-1 ring-border ring-inset"
  >
    <Book className="size-5" />
  </span>
)

const pageTile = (page: PracticePageId) => <IconTile size="large" {...PRACTICE_PAGES[page].tile} />

function pictureOf(target: IndexTarget): ReactNode {
  switch (target.opens) {
    case 'piece':
      return <PieceCover entry={target.entry} size="row" />
    case 'playlist':
      return <IconTile size="large" {...PAGE_TILES.playlist} />
    case 'lesson':
    case 'course-lesson':
      return LESSON_TILE
    case 'course':
      return <IconTile size="large" {...PAGE_TILES.course} />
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
        <IconTile size="large" icon={PAGE_TILES.glossary.icon} paint={PAGE_TILES.glossary.paint} />
      )
    case 'setting':
      return <IconTile size="large" icon={target.page.icon} paint={target.page.paint} />
    case 'exercise':
      return pageTile('exercises')
  }
}

const result = (entry: IndexEntry, archived: string): Option => ({
  id: entry.id,
  label: entry.kind === 'chords' ? printedSymbol(entry.title) : entry.title,
  detail: entry.detail,
  note: entry.target.opens === 'piece' && entry.target.archived ? archived : undefined,
  link: targetLink(entry.target).link,
  picture: pictureOf(entry.target),
})

export function SearchPalette({ initial, onClose }: { initial: string; onClose: () => void }) {
  const { t } = useTranslation(['search', 'learn', 'practice'])
  const locale = useLocale()
  const router = useRouter()
  const { views } = router.options.context
  const recent = useStore(views, selectRecentSearches)
  const learned = useProgress(selectLearned)
  const stepTitle = useStepTitle()
  const [query, setQuery] = useState(initial)
  const wanted = useDeferredValue(query)
  const names = useIndexNames()
  const index = useIndex(names)
  const typing = wanted.trim() !== ''
  const sections = useMemo((): Section[] => {
    if (!typing) {
      const next = continueStep(learned)
      const piece = next?.step.kind === 'piece' ? pieceById(next.step.pieceId) : undefined
      const link = !next
        ? undefined
        : next.step.kind === 'piece'
          ? piece && targetLink({ opens: 'piece', entry: piece, archived: false }).link
          : stepLink(next.step)
      const place = next && continuePlace(next, learned)
      const goOn: Option[] =
        next && link && place
          ? [
              {
                id: 'continue',
                label: stepTitle(next.step).primary,
                detail: `${t(`learn:${continueVerb(next, learned)}`)} · ${
                  'n' in place
                    ? t('learn:lessonOf', { n: place.n, count: place.count })
                    : localText(('course' in next ? next.course : next.journey).title, locale)
                }`,
                link,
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
        return {
          ...result(entry, t('archived')),
          detail: group
            ? `${t('groups.practice')} · ${t(`practice:groups.${group.id}`)}`
            : undefined,
        }
      })
      return [{ title: t('suggested'), items: [...goOn, ...pages] }]
    }
    return paletteGroups(searchIndex(index, wanted, typedEntry(wanted, names)), wanted).map(
      (group) => ({
        title: t(`groups.${group.id}`),
        items: group.entries.map((entry) => result(entry, t('archived'))),
      }),
    )
  }, [typing, wanted, learned, stepTitle, index, names, t, locale])
  const choose = (id: string) => {
    const option = sections.flatMap((section) => section.items).find((each) => each.id === id)
    if (!option) return
    if (typing) rememberSearch(views, query)
    onClose()
    void router.navigate(option.link)
  }

  return (
    <SearchWindow
      open
      onOpenChange={(open) => (open ? undefined : onClose())}
      title={t('title')}
      label={t('field')}
      placeholder={t('placeholder')}
      query={query}
      onQuery={setQuery}
      groups={sections}
      onChoose={choose}
      before={
        typing || recent.length === 0 ? null : (
          <section className="flex flex-col gap-1 px-3">
            <div className="flex items-center justify-between">
              <p className="section-label">{t('recent')}</p>
              <Button tone="link" className="px-0" onClick={() => forgetSearches(views)}>
                {t('clearRecent')}
              </Button>
            </div>
            <div className="flex flex-wrap gap-2">
              {recent.map((each) => (
                <Button key={each} tone="quiet" onClick={() => setQuery(each)}>
                  {each}
                </Button>
              ))}
            </div>
          </section>
        )
      }
      empty={
        <StatusMessage
          kind="no-match"
          title={t('none', { query: wanted.trim() })}
          description={t('noneHint')}
        />
      }
    />
  )
}
