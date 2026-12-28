import { Button } from '@piano/ui/primitives/button'
import { PRACTICE_GROUPS, PRACTICE_PAGES, type PracticePageId } from '@/shared/practice-pages'
import { PAGE_TILES } from '@piano/ui/music'
import { Autocomplete } from '@base-ui/react/autocomplete'
import { useRouter } from '@tanstack/react-router'
import { Search, X, Book } from 'lucide-react'
import { useDeferredValue, useMemo, useRef, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useStore } from 'zustand'
import { selectRecentSearches } from '@/entities/views'
import { forgetSearches, rememberSearch } from '@/features/preferences'
import { pieceById } from '@/entities/piece'
import { selectLearned, useProgress } from '@/entities/progress'
import { stepLink } from '@/entities/step'
import { localText } from '@/shared/i18n'
import { cn, LAPTOP, useMediaQuery, useLocale } from '@piano/ui/lib'
import { type Up } from '@/shared/lib'
import { printedSymbol } from '@piano/music'
import {
  OpensPageChevron,
  Sheet,
  SheetContent,
  useClearsToast,
  StatusMessage,
  IconTile,
} from '@piano/ui'
import { Kbd } from '@piano/ui/primitives/kbd'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@piano/ui/primitives/dialog'
import { searchIndex, typedEntry, type IndexEntry, type IndexTarget } from '../model/index-entries'
import { paletteGroups } from '../model/palette-groups'
import { targetLink } from '../model/target-link'
import { useIndex, useIndexNames } from '../model/use-index'
import { useStepTitle } from '@/entities/course'
import { continuePlace, continueStep, continueVerb } from '@/features/progress'
import { PieceCover } from '@/entities/library'

interface Option {
  readonly id: string
  readonly title: string
  readonly detail?: string | undefined
  readonly archived?: boolean
  readonly link: Up
  readonly picture: ReactNode
}

interface Section {
  readonly heading: string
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

const result = (entry: IndexEntry): Option => ({
  id: entry.id,
  title: entry.kind === 'chords' ? printedSymbol(entry.title) : entry.title,
  detail: entry.detail,
  archived: entry.target.opens === 'piece' && entry.target.archived,
  link: targetLink(entry.target).link,
  picture: pictureOf(entry.target),
})

export function SearchPalette({ initial, onClose }: { initial: string; onClose: () => void }) {
  const { t } = useTranslation(['search', 'learn', 'practice'])
  const locale = useLocale()
  const router = useRouter()
  const { views } = router.options.context
  const wide = useMediaQuery(LAPTOP)
  useClearsToast(true)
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
                title: stepTitle(next.step).primary,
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
          ...result(entry),
          detail: group
            ? `${t('groups.practice')} · ${t(`practice:groups.${group.id}`)}`
            : undefined,
        }
      })
      return [{ heading: t('suggested'), items: [...goOn, ...pages] }]
    }
    return paletteGroups(searchIndex(index, wanted, typedEntry(wanted, names)), wanted).map(
      (group) => ({
        heading: t(`groups.${group.id}`),
        items: group.entries.map(result),
      }),
    )
  }, [typing, wanted, learned, stepTitle, index, names, t, locale])
  const fieldRef = useRef<HTMLInputElement>(null)
  const ask = (text: string) => {
    setQuery(text)
    fieldRef.current?.focus()
  }

  const choose = (option: Option) => {
    if (typing) rememberSearch(views, query)
    onClose()
    void router.navigate(option.link)
  }

  const content = (
    <Autocomplete.Root
      inline
      open
      items={sections}
      filter={null}
      value={query}
      onValueChange={setQuery}
      itemToStringValue={(option: Option) => option.title}
      autoHighlight
      keepHighlight
    >
      <div className="flex min-h-0 flex-1 flex-col gap-3">
        <label className="flex h-12 shrink-0 items-center gap-2 rounded-control bg-card pr-1 pl-3 text-muted-foreground ring-1 ring-border focus-within:ring-foreground/35">
          <Search aria-hidden className="size-4.5 shrink-0" />
          <Autocomplete.Input
            ref={fieldRef}
            aria-label={t('field')}
            placeholder={t('placeholder')}
            spellCheck={false}
            className="h-full min-w-0 flex-1 bg-transparent text-base text-foreground outline-none placeholder:text-muted-foreground"
          />
          {query === '' ? null : (
            <button
              type="button"
              aria-label={t('clear')}
              onClick={() => ask('')}
              className="grid size-11 shrink-0 place-items-center rounded-control hover:text-foreground"
            >
              <X aria-hidden className="size-4.5" />
            </button>
          )}
        </label>
        <div className="-mx-4 flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto overscroll-contain px-4 scrollbar-none group-data-[swipe-axis=y]/drawer-popup:-mb-10 group-data-[swipe-axis=y]/drawer-popup:pb-10">
          {!typing && recent.length > 0 ? (
            <section className="mb-2 flex flex-col gap-2 pt-2">
              <div className="-my-2.5 flex items-center justify-between">
                <Caps>{t('recent')}</Caps>
                <button
                  type="button"
                  className="h-11 rounded-control px-1 text-subhead font-semibold text-link"
                  onClick={() => forgetSearches(views)}
                >
                  {t('clearRecent')}
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {recent.map((each) => (
                  <Chip key={each} onClick={() => ask(each)}>
                    {each}
                  </Chip>
                ))}
              </div>
            </section>
          ) : null}
          <Autocomplete.List aria-label={t('title')} className="flex flex-col gap-3 empty:hidden">
            {(section: Section) => (
              <PaletteSection
                key={section.heading}
                section={section}
                lit={wide}
                onChoose={choose}
              />
            )}
          </Autocomplete.List>
          <Autocomplete.Empty className="empty:hidden">
            <StatusMessage
              kind="no-match"
              title={t('none', { query: wanted.trim() })}
              description={t('noneHint')}
              action={
                <Button size="lg" variant="outline" onClick={() => ask('')}>
                  {t('clear')}
                </Button>
              }
            />
          </Autocomplete.Empty>
        </div>
        {wide ? (
          <div
            aria-label={t('keys.label')}
            className="not-any-pointer-fine:hidden -mx-4 flex shrink-0 gap-4 px-5 pt-3 text-footnote text-muted-foreground shadow-[inset_0_1px_0_var(--color-muted)]"
          >
            <span className="flex items-center gap-1">
              <Kbd>↑</Kbd>
              <Kbd>↓</Kbd>
              <span className="ms-0.5">{t('keys.move')}</span>
            </span>
            <span className="flex items-center gap-1">
              <Kbd>↵</Kbd>
              <span className="ms-0.5">{t('keys.open')}</span>
            </span>
            <span className="flex items-center gap-1">
              <Kbd>Esc</Kbd>
              <span className="ms-0.5">{t('keys.close')}</span>
            </span>
          </div>
        ) : null}
      </div>
    </Autocomplete.Root>
  )

  if (!wide)
    return (
      <Sheet open onOpenChange={(open) => (open ? undefined : onClose())}>
        <SheetContent title={t('title')} size="tall" initialFocus={() => fieldRef.current ?? true}>
          {content}
        </SheetContent>
      </Sheet>
    )
  return (
    <Dialog open onOpenChange={(open) => (open ? undefined : onClose())}>
      <DialogContent
        showCloseButton={false}
        initialFocus={fieldRef}
        className="top-24 flex h-[min(30.5rem,calc(100dvh-8rem))] -translate-y-0 flex-col overflow-hidden rounded-window bg-background p-4 shadow-[0_0_0_1px_var(--color-border),var(--elevation-menu)] ring-0 sm:max-w-160"
      >
        <DialogTitle className="sr-only">{t('title')}</DialogTitle>
        <DialogDescription className="sr-only">{t('hint')}</DialogDescription>
        {content}
      </DialogContent>
    </Dialog>
  )
}

function Caps({ children }: { children: ReactNode }) {
  return <p className="px-4 section-label">{children}</p>
}

function Chip({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="h-11 rounded-control bg-muted px-4 text-subhead transition-colors duration-quick hover:duration-0 ease-out hover:bg-accent"
    >
      {children}
    </button>
  )
}

function PaletteSection({
  section,
  lit,
  onChoose,
}: {
  section: Section
  lit: boolean
  onChoose: (option: Option) => void
}) {
  const { t } = useTranslation('search')
  return (
    <Autocomplete.Group items={section.items} className="flex flex-col gap-2">
      <Autocomplete.GroupLabel render={<p />} className="px-4 section-label">
        {section.heading}
      </Autocomplete.GroupLabel>
      <div className="overflow-hidden card">
        <Autocomplete.Collection>
          {(option: Option) => (
            <Autocomplete.Item
              key={option.id}
              value={option}
              onClick={() => onChoose(option)}
              className={cn(
                'flex min-h-15 cursor-pointer items-center gap-3 px-3 py-2 shadow-[inset_0_-1px_0_var(--color-hairline)] last:shadow-none',
                lit && 'data-highlighted:bg-muted',
              )}
            >
              <span className="contents large-text:hidden">{option.picture}</span>
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="line-clamp-2 text-base/[normal] font-semibold text-pretty large-text:line-clamp-5 large-text:hyphens-long-words">
                  {option.title}
                </span>
                {option.detail ? (
                  <span className="line-clamp-1 text-footnote/[normal] text-muted-foreground large-text:line-clamp-4 large-text:hyphens-long-words">
                    {option.detail}
                  </span>
                ) : null}
              </span>
              {option.archived ? (
                <span className="flex h-6 shrink-0 items-center rounded-control bg-muted px-2 text-xs font-semibold text-muted-foreground">
                  {t('archived')}
                </span>
              ) : null}
              <OpensPageChevron />
            </Autocomplete.Item>
          )}
        </Autocomplete.Collection>
      </div>
    </Autocomplete.Group>
  )
}
