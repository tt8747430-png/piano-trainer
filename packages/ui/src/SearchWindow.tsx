import { cn } from './lib/cn'
import { Autocomplete } from '@base-ui/react/autocomplete'
import { CornerDownLeft, Search, X } from 'lucide-react'
import {
  useMemo,
  useRef,
  useState,
  type ComponentType,
  type ReactNode,
  type RefObject,
} from 'react'
import { useTranslation } from 'react-i18next'
import { Badge } from './Badge'
import { Button } from './Button'
import { foldText, matchesQuery, startsWords } from './lib/fold-text'
import { useHeldWhile } from './lib/use-held-while'
import { unbroken } from './lib/unbroken'
import { LAPTOP, useMediaQuery } from './lib/use-media-query'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from './primitives/dialog'
import { Kbd } from './primitives/kbd'
import { Sheet } from './Sheet'
import { useClearsToast } from './use-clears-toast'
import { useClosesOnBack } from './use-closes-on-back'

export interface SearchedItem {
  readonly id: string
  readonly label: string
  readonly detail?: string | undefined
  readonly icon?: ComponentType<{ className?: string; 'aria-hidden'?: boolean }> | undefined
  readonly picture?: ReactNode
  readonly note?: string | undefined
  readonly keys?: string | undefined
  readonly alsoCalled?: string | undefined
  readonly reason?: string | undefined
  readonly onlyTyped?: boolean
  readonly run: () => void
}

export interface SearchedGroup {
  readonly title: string
  readonly items: readonly SearchedItem[]
}

interface RecentSearches {
  readonly searches: readonly string[]
  readonly onForget: () => void
}

const usableFirst = (items: readonly SearchedItem[]): readonly SearchedItem[] => [
  ...items.filter((item) => item.reason === undefined),
  ...items.filter((item) => item.reason !== undefined),
]

function namedFirst({ title, items }: SearchedGroup, query: string): SearchedGroup {
  if (query === '') return { title, items: items.filter((item) => !item.onlyTyped) }
  const toldOf = (item: SearchedItem) => [item.label, item.detail ?? '', item.alsoCalled ?? '']
  const begun = foldText(query).trim()
  const named = [
    ...items.filter(({ label }) => foldText(label) === begun),
    ...items.filter(({ label }) => foldText(label).startsWith(begun)),
    ...items.filter(({ label }) => startsWords([label], query)),
    ...items.filter(({ label }) => matchesQuery([label], query)),
  ]
  const told = items.filter((item) => startsWords(toldOf(item), query))
  const found = [...new Set([...usableFirst(named), ...usableFirst(told)])]
  return {
    title,
    items:
      found.length > 0
        ? found
        : usableFirst(items.filter((item) => matchesQuery(toldOf(item), query))),
  }
}

export function SearchWindow({
  open,
  onOpenChange,
  title,
  placeholder,
  groups,
  query: given,
  onQuery,
  recent,
  empty,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  placeholder: string
  groups: readonly SearchedGroup[] | ((query: string) => readonly SearchedGroup[])
  query?: string
  onQuery?: (query: string) => void
  recent?: RecentSearches
  empty: (query: string) => ReactNode
}) {
  const laptop = useHeldWhile(open, useMediaQuery(LAPTOP))
  const field = useRef<HTMLInputElement>(null)
  const [own, setOwn] = useState('')
  const query = given ?? own
  const setQuery = onQuery ?? setOwn
  useClearsToast(open)
  const show = (next: boolean) => {
    if (!next) setQuery('')
    onOpenChange(next)
  }
  useClosesOnBack(open, () => show(false))
  const content = (
    <SearchContent
      {...{ title, placeholder, query, groups, recent, empty, field }}
      onQuery={setQuery}
      onChoose={(item) => {
        show(false)
        item.run()
      }}
    />
  )
  if (!laptop)
    return (
      <Sheet
        open={open}
        onOpenChange={show}
        title={title}
        size="tall"
        dismiss="close"
        initialFocus={() => field.current ?? true}
      >
        {content}
      </Sheet>
    )
  return (
    <Dialog open={open} onOpenChange={show}>
      <DialogContent
        showCloseButton={false}
        initialFocus={field}
        className="top-24 flex max-h-[min(36rem,calc(100dvh-8rem))] -translate-y-0 flex-col gap-0 overflow-hidden p-0 text-base sm:max-w-160"
      >
        <DialogTitle className="sr-only">{title}</DialogTitle>
        <DialogDescription className="sr-only">{placeholder}</DialogDescription>
        {content}
      </DialogContent>
    </Dialog>
  )
}

function SearchContent({
  title,
  placeholder,
  query,
  onQuery,
  groups,
  onChoose,
  recent,
  empty,
  field,
}: {
  title: string
  placeholder: string
  query: string
  onQuery: (query: string) => void
  groups: readonly SearchedGroup[] | ((query: string) => readonly SearchedGroup[])
  onChoose: (item: SearchedItem) => void
  recent: RecentSearches | undefined
  empty: (query: string) => ReactNode
  field: RefObject<HTMLInputElement | null>
}) {
  const { t } = useTranslation('common')
  const wanted = query.trim()
  const shown = useMemo(
    () =>
      (typeof groups === 'function'
        ? groups(wanted)
        : groups.map((group) => namedFirst(group, wanted))
      ).filter((group) => group.items.length > 0),
    [groups, wanted],
  )
  const signed = shown.some(({ items }) => items.some(({ icon, picture }) => icon ?? picture))
  return (
    <Autocomplete.Root
      inline
      open
      items={shown}
      filter={null}
      value={query}
      onValueChange={onQuery}
      itemToStringValue={(item: SearchedItem) => item.label}
      autoHighlight="always"
      keepHighlight
    >
      <div className="flex min-h-0 flex-1 flex-col max-lg:gap-3">
        <label className="flex h-11 shrink-0 cursor-text items-center gap-3 text-muted-foreground max-lg:rounded-control max-lg:border max-lg:border-transparent max-lg:bg-muted max-lg:ps-3 max-lg:pe-1 max-lg:has-[input:focus]:border-primary max-lg:has-[input:focus]:inset-ring-1 max-lg:has-[input:focus]:inset-ring-primary lg:h-16 lg:ps-5 lg:pe-3">
          <Search aria-hidden className="size-5 shrink-0 lg:text-link" />
          <Autocomplete.Input
            ref={field}
            type="search"
            aria-label={title}
            placeholder={placeholder}
            enterKeyHint="search"
            autoCapitalize="off"
            spellCheck={false}
            className="h-full min-w-0 flex-1 bg-transparent text-base text-ellipsis text-foreground outline-none placeholder:text-muted-foreground lg:text-lg [&::-webkit-search-cancel-button]:appearance-none"
          />
          {query === '' ? null : (
            <Button
              tone="ghost"
              icon={X}
              label={t('clearSearch')}
              onClick={() => {
                onQuery('')
                field.current?.focus()
              }}
            />
          )}
        </label>
        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain scrollbar-none max-lg:-mx-4 max-lg:px-1 max-lg:pb-6 lg:border-t lg:border-border lg:p-2">
          {recent && wanted === '' && recent.searches.length > 0 ? (
            <section className="flex flex-col gap-1 px-3">
              <div className="flex items-center justify-between">
                <p className="section-label">{t('searchWindow.recent')}</p>
                <Button
                  tone="link"
                  onClick={() => {
                    recent.onForget()
                    field.current?.focus()
                  }}
                >
                  {t('searchWindow.forget')}
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {recent.searches.map((each) => (
                  <Button
                    key={each}
                    tone="quiet"
                    onClick={() => {
                      onQuery(each)
                      field.current?.focus()
                    }}
                  >
                    {each}
                  </Button>
                ))}
              </div>
            </section>
          ) : null}
          <Autocomplete.List aria-label={title} className="flex flex-col gap-3 empty:hidden">
            {(group: SearchedGroup) => (
              <Autocomplete.Group
                key={group.title}
                items={group.items}
                className="flex flex-col gap-1"
              >
                <Autocomplete.GroupLabel render={<p />} className="px-3 pt-2 pb-1 section-label">
                  {group.title}
                </Autocomplete.GroupLabel>
                <Autocomplete.Collection>
                  {(item: SearchedItem) => (
                    <Autocomplete.Item
                      key={item.id}
                      value={item}
                      disabled={Boolean(item.reason)}
                      onClick={() => onChoose(item)}
                      className="group/found flex min-h-14 cursor-pointer items-center gap-3 rounded-control px-3 py-2 reacts-surface not-data-disabled:data-highlighted:reacts-hover not-data-disabled:active:reacts-press data-disabled:cursor-default lg:min-h-11 lg:py-1"
                    >
                      <Found item={item} signed={signed} />
                    </Autocomplete.Item>
                  )}
                </Autocomplete.Collection>
              </Autocomplete.Group>
            )}
          </Autocomplete.List>
          <Autocomplete.Empty className="empty:hidden">
            {shown.length === 0 && wanted !== '' ? empty(wanted) : null}
          </Autocomplete.Empty>
        </div>
      </div>
    </Autocomplete.Root>
  )
}

function Found({ item, signed }: { item: SearchedItem; signed: boolean }) {
  const { icon: Icon } = item
  const beside = item.reason ?? item.detail
  return (
    <>
      {item.picture ? (
        <span className="contents large-text:hidden">{item.picture}</span>
      ) : Icon ? (
        <Icon
          aria-hidden
          className="size-5 shrink-0 text-muted-foreground group-data-highlighted/found:lg:text-current large-text:hidden"
        />
      ) : signed ? (
        <span className="size-5 shrink-0 large-text:hidden" />
      ) : null}
      <span className="flex min-w-0 flex-1 flex-col gap-1 lg:flex-row lg:items-baseline lg:gap-4">
        <span
          className={cn(
            'line-clamp-2 text-base/tight font-medium text-pretty large-text:line-clamp-5 large-text:hyphens-long-words group-data-disabled/found:text-muted-foreground',
            item.reason ? 'lg:flex-1' : 'lg:max-w-3/4 lg:shrink-0',
          )}
        >
          {unbroken(item.label)}
        </span>
        {beside ? (
          <>
            {' '}
            <span
              className={cn(
                'text-sm text-muted-foreground group-data-highlighted/found:lg:text-current lg:text-end large-text:line-clamp-4 large-text:hyphens-long-words',
                item.reason
                  ? 'line-clamp-2 lg:max-w-1/2'
                  : 'line-clamp-1 lg:ms-auto lg:block lg:min-w-0 lg:truncate',
              )}
            >
              {unbroken(beside)}
            </span>
          </>
        ) : null}
      </span>
      {item.note ? <Badge>{item.note}</Badge> : null}
      {item.keys ? <Kbd className="not-any-pointer-fine:hidden">{item.keys}</Kbd> : null}
      <CornerDownLeft
        aria-hidden
        className="invisible size-4 shrink-0 group-data-highlighted/found:visible max-lg:hidden not-any-pointer-fine:hidden"
      />
    </>
  )
}
