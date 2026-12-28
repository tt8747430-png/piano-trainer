import { useHeldWhile } from './lib/use-held-while'
import { Autocomplete } from '@base-ui/react/autocomplete'
import { Search, X } from 'lucide-react'
import { useRef, type ComponentType, type ReactNode, type RefObject } from 'react'
import { useTranslation } from 'react-i18next'
import { Badge } from './Badge'
import { Button } from './Button'
import { LAPTOP, useMediaQuery } from './lib/use-media-query'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from './primitives/dialog'
import { Kbd } from './primitives/kbd'
import { Sheet } from './Sheet'
import { useClearsToast } from './use-clears-toast'

export interface SearchedItem {
  readonly id: string
  readonly label: string
  readonly detail?: string | undefined
  readonly icon?: ComponentType<{ className?: string; 'aria-hidden'?: boolean }> | undefined
  readonly picture?: ReactNode
  readonly note?: string | undefined
  readonly keys?: string | undefined
}

export interface SearchedGroup {
  readonly title: string
  readonly items: readonly SearchedItem[]
}

export function SearchWindow({
  open,
  onOpenChange,
  title,
  label = title,
  placeholder,
  query,
  onQuery,
  groups,
  onChoose,
  before,
  empty,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  label?: string
  placeholder: string
  query: string
  onQuery: (query: string) => void
  groups: readonly SearchedGroup[]
  onChoose: (id: string) => void
  before?: ReactNode
  empty: ReactNode
}) {
  const laptop = useHeldWhile(open, useMediaQuery(LAPTOP))
  const field = useRef<HTMLInputElement>(null)
  useClearsToast(open)
  const content = (
    <SearchContent
      {...{
        title,
        label,
        placeholder,
        query,
        onQuery,
        groups,
        onChoose,
        before,
        empty,
        field,
        laptop,
      }}
    />
  )
  if (!laptop)
    return (
      <Sheet
        open={open}
        onOpenChange={onOpenChange}
        title={title}
        size="tall"
        dismiss="close"
        initialFocus={() => field.current ?? true}
      >
        {content}
      </Sheet>
    )
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        initialFocus={field}
        className="top-24 flex h-[min(32rem,calc(100dvh-8rem))] -translate-y-0 flex-col gap-0 overflow-hidden p-0 text-base sm:max-w-160"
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
  label,
  placeholder,
  query,
  onQuery,
  groups,
  onChoose,
  before,
  empty,
  field,
  laptop,
}: {
  title: string
  label: string
  placeholder: string
  query: string
  onQuery: (query: string) => void
  groups: readonly SearchedGroup[]
  onChoose: (id: string) => void
  before: ReactNode
  empty: ReactNode
  field: RefObject<HTMLInputElement | null>
  laptop: boolean
}) {
  const { t } = useTranslation('common')
  const shown = groups.filter((group) => group.items.length > 0)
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
        <label className="flex h-12 shrink-0 items-center gap-3 rounded-control border border-input bg-card ps-4 pe-1 text-muted-foreground focus-within:border-primary lg:h-15 lg:rounded-none lg:border-x-0 lg:border-t-0 lg:border-border lg:focus-within:border-border">
          <Search aria-hidden className="size-5 shrink-0" />
          <Autocomplete.Input
            ref={field}
            type="search"
            aria-label={label}
            placeholder={placeholder}
            enterKeyHint="search"
            autoCapitalize="off"
            spellCheck={false}
            className="h-full min-w-0 flex-1 bg-transparent text-base text-ellipsis text-foreground outline-none placeholder:text-muted-foreground [&::-webkit-search-cancel-button]:appearance-none"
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
        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain scrollbar-none max-lg:-mx-4 max-lg:px-1 max-lg:pb-6 lg:p-2">
          {before ? (
            <div className="contents" onClick={() => field.current?.focus()}>
              {before}
            </div>
          ) : null}
          <Autocomplete.List aria-label={title} className="flex flex-col gap-4 empty:hidden">
            {(group: SearchedGroup) => (
              <Autocomplete.Group key={group.title} items={group.items} className="flex flex-col">
                <Autocomplete.GroupLabel render={<p />} className="px-3 pt-2 pb-1 section-label">
                  {group.title}
                </Autocomplete.GroupLabel>
                <Autocomplete.Collection>
                  {(item: SearchedItem) => (
                    <Autocomplete.Item
                      key={item.id}
                      value={item}
                      onClick={() => onChoose(item.id)}
                      className="flex min-h-14 cursor-pointer items-center gap-3 rounded-control px-3 py-2 active:bg-muted-strong lg:data-highlighted:bg-muted"
                    >
                      <Found item={item} />
                    </Autocomplete.Item>
                  )}
                </Autocomplete.Collection>
              </Autocomplete.Group>
            )}
          </Autocomplete.List>
          <Autocomplete.Empty className="empty:hidden">{empty}</Autocomplete.Empty>
        </div>
        {laptop ? (
          <div className="flex h-12 shrink-0 items-center gap-4 border-t border-border px-4 text-sm text-muted-foreground not-any-pointer-fine:hidden">
            <Hint keys={['↑', '↓']}>{t('searchWindow.move')}</Hint>
            <Hint keys={['↵']}>{t('searchWindow.choose')}</Hint>
            <Hint keys={['Esc']}>{t('searchWindow.close')}</Hint>
          </div>
        ) : null}
      </div>
    </Autocomplete.Root>
  )
}

function Found({ item }: { item: SearchedItem }) {
  const { icon: Icon } = item
  return (
    <>
      {item.picture ? (
        <span className="contents large-text:hidden">{item.picture}</span>
      ) : Icon ? (
        <Icon aria-hidden className="size-5 shrink-0 text-muted-foreground large-text:hidden" />
      ) : null}
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="line-clamp-2 text-base/snug font-medium text-pretty large-text:line-clamp-5 large-text:hyphens-long-words">
          {item.label}
        </span>
        {item.detail ? (
          <>
            {' '}
            <span className="line-clamp-1 text-sm text-muted-foreground large-text:line-clamp-4 large-text:hyphens-long-words">
              {item.detail}
            </span>
          </>
        ) : null}
      </span>
      {item.note ? <Badge>{item.note}</Badge> : null}
      {item.keys ? <Kbd className="not-any-pointer-fine:hidden">{item.keys}</Kbd> : null}
    </>
  )
}

function Hint({ keys, children }: { keys: readonly string[]; children: ReactNode }) {
  return (
    <span className="flex items-center gap-2">
      <span className="flex gap-1">
        {keys.map((key) => (
          <Kbd key={key}>{key}</Kbd>
        ))}
      </span>
      {children}
    </span>
  )
}
