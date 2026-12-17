import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  fitsPlaceholders,
  insertPlaceholder,
  memoryFor,
  placeholdersOf,
  wordDiff,
  type CatalogEntry,
  type Remembered,
  type ShownSegment,
} from '@/shared/lib/content-source'
import { formatPercent, useLocale } from '@/shared/i18n'
import { cn } from '@/shared/lib'
import { Button } from '@/shared/ui/primitives/button'
import { ShownText } from './ShownText'

const STATE_INK = {
  translated: 'text-learned',
  fuzzy: 'text-attention',
  untranslated: 'text-destructive',
  obsolete: 'text-muted-foreground',
} as const

const KNOWN_CONTEXTS = [
  'title',
  'summary',
  'line',
  'goal',
  'heading',
  'text',
  'lead',
  'list',
] as const

function useContextName() {
  const { t } = useTranslation('admin')
  return (context: string): string => {
    const known = KNOWN_CONTEXTS.find((each) => each === context)
    if (known) return t(`texts.contexts.${known}`)
    const [tag = context, attribute = ''] = context.split('.')
    const named = tag.charAt(0).toLocaleUpperCase() + tag.slice(1)
    return attribute ? t('texts.tagContext', { tag: named, attribute }) : named
  }
}

const SUGGESTION =
  'flex min-h-13 w-full items-center gap-3 rounded-control bg-background px-3 py-1.5 text-left ring-1 ring-border ring-inset transition-colors duration-quick ease-out hover:bg-muted hover:duration-0 focus-visible:-outline-offset-3'

export function TranslationRow({
  segment,
  entry,
  memory,
  open,
  phone,
  onOpen,
  onCommit,
  onKeep,
  onRefused,
}: {
  segment: ShownSegment
  entry: CatalogEntry
  memory: readonly Remembered[]
  open: boolean
  phone: boolean
  onOpen: () => void
  onCommit: (tgt: string) => void
  onKeep: () => void
  onRefused: (refused: boolean) => void
}) {
  const { t } = useTranslation('admin')
  const contextName = useContextName()
  const locale = useLocale()
  const field = useRef<HTMLTextAreaElement>(null)
  const [text, setText] = useState(entry.tgt)
  const [caret, setCaret] = useState<{ from: number; to: number } | null>(null)
  const fits = fitsPlaceholders(segment.src, text)
  const marks = placeholdersOf(segment.src, segment.shown)
  const suggestions = open ? memoryFor(segment.src, memory) : []

  const refusedNow = useEffectEvent((refused: boolean) => onRefused(refused))
  useEffect(() => refusedNow(!fits), [fits])
  useEffect(() => () => refusedNow(false), [])

  useLayoutEffect(() => {
    const element = field.current
    if (!element || !caret) return
    element.focus()
    element.setSelectionRange(caret.from, caret.to)
  }, [caret])

  const put = (next: string) => {
    setText(next)
    if (fitsPlaceholders(segment.src, next)) onCommit(next)
  }
  const { state } = entry
  const stateName =
    state === 'translated'
      ? t('texts.translated')
      : state === 'fuzzy'
        ? t('texts.fuzzy')
        : t('texts.untranslated')
  const errorId = `refused-${segment.hash}`

  const english = (
    <div className="flex min-w-0 flex-col gap-1.5">
      <span className="flex items-center gap-2 text-footnote text-muted-foreground">
        <span>{contextName(segment.context)}</span>
        <span aria-hidden>·</span>
        <span className={cn('font-semibold', STATE_INK[state])}>{stateName}</span>
      </span>
      <p className="text-base/normal wrap-break-word">
        <ShownText text={segment.src} shown={segment.shown} />
      </p>
    </div>
  )

  const helpers =
    open && (entry.state === 'fuzzy' || suggestions.length > 0 || marks.length > 0) ? (
      <div className="flex flex-col gap-3">
        {entry.state === 'fuzzy' && entry.prev_src !== undefined ? (
          <div className="flex flex-col gap-1 rounded-control bg-background p-3 ring-1 ring-border ring-inset">
            <span className="text-footnote font-semibold text-muted-foreground">
              {t('texts.changed')}
            </span>
            <p className="text-subhead/normal wrap-break-word">
              {wordDiff(entry.prev_src, segment.src).map((part, index) =>
                part.change === 'same' ? (
                  <ShownText key={index} text={part.text} shown={segment.shown} />
                ) : part.change === 'gone' ? (
                  <del key={index} className="text-destructive">
                    <ShownText text={part.text} shown={segment.shown} />
                  </del>
                ) : (
                  <ins
                    key={index}
                    className="rounded-[0.25rem] bg-paint-grass px-0.5 font-semibold text-learned no-underline"
                  >
                    <ShownText text={part.text} shown={segment.shown} />
                  </ins>
                ),
              )}
            </p>
            <Button variant="link" className="-ms-2 mt-1 h-10 self-start px-2" onClick={onKeep}>
              {t('texts.keep')}
            </Button>
          </div>
        ) : null}
        {suggestions.length > 0 ? (
          <div className="flex flex-col gap-1">
            <span className="text-footnote font-semibold text-muted-foreground">
              {t('texts.memory')}
            </span>
            {suggestions.map((suggestion) => (
              <button
                key={suggestion.tgt}
                type="button"
                className={SUGGESTION}
                onClick={() => put(suggestion.tgt)}
              >
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="text-subhead wrap-break-word">
                    <ShownText text={suggestion.tgt} shown={segment.shown} />
                  </span>
                  <span className="text-footnote text-muted-foreground wrap-break-word">
                    <ShownText text={suggestion.src} shown={segment.shown} />
                  </span>
                </span>
                <span className="shrink-0 text-footnote font-semibold text-muted-foreground tabular-nums">
                  {formatPercent(locale, suggestion.score * 100)}
                </span>
              </button>
            ))}
          </div>
        ) : null}
        {marks.length > 0 ? (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-footnote font-semibold text-muted-foreground">
              {t('texts.insert')}
            </span>
            {marks.map((mark) => (
              <Button
                key={mark.n}
                variant="quiet"
                className="h-9 gap-1.5 px-3 text-sm font-semibold"
                aria-label={t('texts.insertMark', { n: mark.n })}
                onClick={() => {
                  const element = field.current
                  const from = element?.selectionStart ?? text.length
                  const to = element?.selectionEnd ?? text.length
                  const inserted = insertPlaceholder(text, from, to, mark)
                  put(inserted.text)
                  setCaret({ from: inserted.from, to: inserted.to })
                }}
              >
                <span className="text-muted-foreground">{mark.n}</span>
                {mark.shown}
              </Button>
            ))}
          </div>
        ) : null}
      </div>
    ) : null

  const russian = (
    <div className="flex min-w-0 flex-col gap-2">
      <textarea
        ref={field}
        value={text}
        rows={2}
        lang="ru"
        aria-label={t('texts.fieldLabel', { text: segment.src.slice(0, 40) })}
        aria-invalid={!fits}
        aria-describedby={fits ? undefined : errorId}
        placeholder={t('texts.field')}
        onFocus={onOpen}
        onChange={(event) => put(event.target.value)}
        className={cn(
          'field-sizing-content min-h-12 w-full resize-none rounded-control px-3 py-3 text-base/normal text-foreground outline-none placeholder:text-muted-foreground',
          fits
            ? open
              ? 'bg-background ring-[1.5px] ring-foreground ring-inset'
              : 'bg-background ring-1 ring-border ring-inset'
            : 'bg-alert ring-[1.5px] ring-destructive ring-inset',
        )}
      />
      {fits ? null : (
        <span id={errorId} role="alert" className="text-subhead text-destructive">
          {t('texts.marksRefused', {
            marks: marks.map(({ n }) => n).join(t('texts.and')),
          })}
        </span>
      )}
      {helpers}
    </div>
  )

  return (
    <div
      className={cn(
        'px-4 py-3 shadow-[inset_0_-1px_0_var(--color-muted)] last:shadow-none',
        open && 'bg-background/60',
        phone ? 'flex flex-col gap-2' : 'grid grid-cols-2 gap-6',
      )}
    >
      {english}
      {russian}
    </div>
  )
}
