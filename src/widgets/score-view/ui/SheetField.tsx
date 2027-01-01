import {
  useCallback,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react'
import { Check } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@piano/ui'
import { cn } from '@piano/ui/lib'
import type { Letters } from '@piano/music/notation'
import { Input } from '@piano/ui/primitives/input'
import { Textarea } from '@piano/ui/primitives/textarea'
import { Popover, PopoverContent } from '@piano/ui/primitives/popover'
import { type SheetField as Field, DOCKED_FIELD_HOOK } from '@/features/edit-score'
import { useFieldDocked } from './field-docked'

type Kind = Field['kind'] | 'staffName'

const ON = {
  side: 'bottom',
  align: 'start',
  sideOffset: ({ anchor }: { anchor: { height: number } }) => -anchor.height,
} as const

const IN_PLACE_PAD = 3

const IN_PLACE = {
  side: 'bottom',
  align: 'start',
  alignOffset: -IN_PLACE_PAD,
  sideOffset: ({ anchor }: { anchor: { height: number } }) => -anchor.height - IN_PLACE_PAD,
} as const

const OVER = { side: 'top', align: 'center', sideOffset: 6 } as const

const UNDER = { side: 'bottom', align: 'center', sideOffset: 6 } as const

const DOCKED = { side: 'top', align: 'center', sideOffset: 6 } as const

const PLACES = {
  chord: ON,
  lyrics: ON,
  fingering: OVER,
  text: OVER,
  figures: UNDER,
  dynamic: UNDER,
  tempo: OVER,
  key: OVER,
  time: OVER,
  section: OVER,
  interval: OVER,
  moveBy: OVER,
  lineWords: OVER,
  bars: OVER,
  holds: OVER,
  clef: OVER,
  repeats: OVER,
  ornaments: OVER,
  techniques: OVER,
  tuplet: OVER,
  staffName: ON,
} as const satisfies Readonly<Record<Kind, object>>

const FACES = {
  chord: 'w-36 font-score font-semibold',
  lyrics: 'w-32 font-score',
  fingering: 'w-24 text-center font-score font-semibold tabular-nums',
  text: 'w-44 font-score',
  figures: 'w-28 text-center font-score font-semibold',
  dynamic: 'w-24 text-center font-score font-semibold italic',
  tempo: 'w-44 font-score font-semibold',
  key: 'w-28 text-center font-score font-semibold',
  time: 'w-24 text-center font-score font-semibold tabular-nums',
  section: 'w-44 font-score',
  interval: 'w-24 text-center font-score font-semibold tabular-nums',
  moveBy: 'w-24 text-center font-score font-semibold tabular-nums',
  lineWords: 'w-44 font-score italic',
  bars: 'w-24 text-center font-score font-semibold tabular-nums',
  holds: 'w-32 text-center font-score font-semibold',
  clef: 'w-32 text-center font-score font-semibold',
  repeats: 'w-36 text-center font-score font-semibold',
  ornaments: 'w-32 text-center font-score font-semibold',
  techniques: 'w-36 text-center font-score italic',
  tuplet: 'w-24 text-center font-score font-semibold tabular-nums',
  staffName: 'w-44 font-score',
} as const satisfies Readonly<Record<Kind, string>>

const INPUT_MODES = {
  chord: 'text',
  lyrics: 'text',
  fingering: 'numeric',
  text: 'text',
  figures: 'text',
  dynamic: 'text',
  tempo: 'text',
  key: 'text',
  time: 'text',
  section: 'text',
  interval: 'text',
  moveBy: 'text',
  lineWords: 'text',
  bars: 'text',
  holds: 'text',
  clef: 'text',
  repeats: 'text',
  ornaments: 'text',
  techniques: 'text',
  tuplet: 'text',
  staffName: 'text',
} as const satisfies Readonly<Record<Kind, 'text' | 'numeric'>>

const STEPS_ALONG: ReadonlySet<Kind> = new Set(['chord', 'lyrics', 'fingering'])

function atEdge(input: HTMLInputElement, end: boolean): boolean {
  const from = input.selectionStart ?? 0
  const to = input.selectionEnd ?? 0
  const whole = from === 0 && to === input.value.length
  const edge = end ? input.value.length : 0
  return whole || (from === to && from === edge)
}

export function SheetField({
  kind,
  anchor,
  label,
  text,
  onText,
  at,
  error,
  onGo,
  onClose,
  onKey,
  onLetters,
  under = false,
  maxLength,
  hint,
  beside,
  suggested,
  children,
}: {
  kind: Kind
  anchor: HTMLElement | null
  label: string
  text: string
  onText: (text: string) => void
  at: string
  error?: string | undefined
  onGo: (direction: -1 | 1) => void
  onClose: (dropped: boolean) => void
  onKey?: (event: KeyboardEvent) => boolean
  onLetters?: (letters: Letters) => void
  under?: boolean
  maxLength?: number | undefined
  hint?: string | undefined
  beside?: ReactNode
  suggested?: { list: string; active: string | undefined } | undefined
  children?: ReactNode
}) {
  const { t } = useTranslation('common')
  const id = useId()
  const docked = useFieldDocked()
  const stepsAlong = STEPS_ALONG.has(kind)
  const input = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null)
  const opened = useCallback((element: HTMLInputElement | HTMLTextAreaElement | null) => {
    input.current = element
    element?.focus()
    element?.select()
  }, [])
  useLayoutEffect(() => {
    input.current?.select()
  }, [at])
  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.nativeEvent.isComposing) return
    if (onKey?.(event)) {
      event.preventDefault()
      return
    }
    const field = event.currentTarget
    if (event.key === 'Enter' && stepsAlong && !docked) onClose(false)
    else if (event.key === 'Enter' || (event.key === 'ArrowRight' && atEdge(field, true))) onGo(1)
    else if (event.key === 'ArrowLeft' && atEdge(field, false)) onGo(-1)
    else return
    event.preventDefault()
  }
  const onLinesKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.nativeEvent.isComposing) return
    if (onKey?.(event)) {
      event.preventDefault()
      return
    }
    if (docked || event.key !== 'Enter' || event.shiftKey) return
    event.preventDefault()
    onGo(1)
  }
  const errorId = `${id}-error`
  const inPlace = kind === 'chord' && !docked && anchor !== null
  const anchorBox = inPlace ? anchor.getBoundingClientRect() : null
  const font = anchorBox?.height ?? 0
  const least = anchorBox?.width ?? 0
  const extra = beside !== undefined || children !== undefined
  const [wasEmpty, setWasEmpty] = useState(text === '')
  if (text === '' && !wasEmpty) setWasEmpty(true)
  const wholeHint =
    wasEmpty && hint !== undefined && !docked
      ? { minWidth: `min(${hint.length + 3}ch, 23rem)` }
      : undefined
  return (
    <Popover
      open
      onOpenChange={(open, { reason }) => {
        if (!open) onClose(reason === 'escape-key')
      }}
    >
      <PopoverContent
        anchor={anchor}
        {...(docked ? DOCKED : under ? UNDER : inPlace ? IN_PLACE : PLACES[kind])}
        aria-label={label}
        initialFocus={input}
        finalFocus={false}
        {...DOCKED_FIELD_HOOK.when(docked)}
        className={cn(
          'gap-2 p-2 data-[side=top]:flex-col-reverse',
          docked
            ? 'w-[calc(100vw-0.75rem)] max-w-none rounded-control p-2'
            : 'w-auto max-w-[min(24rem,calc(100vw-1rem))]',
          inPlace && 'items-start gap-2 bg-transparent p-0 shadow-none! ring-0',
        )}
      >
        <div className={cn('flex items-center gap-1', inPlace && 'contents')}>
          {kind === 'text' ? (
            <Textarea
              ref={opened}
              aria-label={label}
              placeholder={hint}
              value={text}
              maxLength={maxLength}
              rows={1}
              autoCapitalize="off"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              onChange={(event) => onText(event.target.value)}
              onKeyDown={onLinesKeyDown}
              onSelect={({ currentTarget: { selectionStart: from, selectionEnd: to } }) =>
                onLetters?.({ from, to })
              }
              className={cn(
                'max-h-32 min-h-11 min-w-0 flex-1 resize-none rounded-control bg-card px-2 py-1.5 text-xl md:text-xl',
                FACES[kind],
              )}
              style={wholeHint}
            />
          ) : (
            <Input
              ref={opened}
              aria-label={label}
              placeholder={hint}
              aria-invalid={error !== undefined}
              aria-errormessage={error === undefined ? undefined : errorId}
              {...(suggested && {
                role: 'combobox',
                'aria-autocomplete': 'list' as const,
                'aria-expanded': true,
                'aria-controls': suggested.list,
                'aria-activedescendant': suggested.active,
              })}
              value={text}
              maxLength={maxLength}
              inputMode={INPUT_MODES[kind]}
              enterKeyHint={docked && stepsAlong ? 'next' : 'done'}
              autoCapitalize="off"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              onChange={(event) => onText(event.target.value)}
              onKeyDown={onKeyDown}
              className={cn(
                'h-11 min-w-0 flex-1 rounded-control bg-card px-2 text-xl md:text-xl',
                PLACES[kind] === ON &&
                  !docked &&
                  'rounded-inner border-0 bg-background shadow-none ring-[1.5px] ring-chosen-edge outline-none',
                FACES[kind],
                inPlace &&
                  'h-auto w-auto flex-none rounded-inner bg-card p-0.75 leading-none font-bold caret-foreground md:text-[length:inherit]',
              )}
              style={
                inPlace
                  ? {
                      fontSize: font,
                      width: `max(calc(${Math.max(2, text.length + 1)}ch + 6px), ${least + 6}px)`,
                    }
                  : wholeHint
              }
            />
          )}
          {docked && kind === 'text' ? (
            <Button icon={Check} label={t('done')} onClick={() => onClose(false)} />
          ) : null}
          {inPlace || docked ? null : beside}
        </div>
        {docked ? (
          <div className="flex items-center gap-1">
            <p aria-hidden className="flex-1 px-1 text-sm text-pretty text-muted-foreground">
              {label}
            </p>
            {beside}
          </div>
        ) : null}
        {error === undefined ? null : (
          <p
            id={errorId}
            className={cn(
              'text-sm text-pretty text-destructive-text',
              inPlace ? 'layer px-2 py-1' : 'w-0 min-w-[max(100%,7.5rem)] px-1',
            )}
          >
            {error}
          </p>
        )}
        {inPlace && extra ? (
          <div className="flex flex-col layer p-1">
            {beside}
            {children}
          </div>
        ) : (
          children
        )}
      </PopoverContent>
    </Popover>
  )
}
