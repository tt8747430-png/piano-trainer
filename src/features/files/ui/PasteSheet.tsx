import { Fragment, useMemo, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { TITLE_MAX, useSectionHeading } from '@/entities/piece'
import { useKeyName } from '@/shared/i18n'
import {
  readPastedChart,
  slotsToCheck,
  withSlotWritten,
  type PastedLine,
  type PastedSlot,
} from '@/shared/lib/arrangement'
import { cn } from '@piano/ui/lib'
import { printedSymbol, transposedKey, pitchClass } from '@/shared/lib/music'
import { BackButton } from '@/shared/ui'
import { MakeSheet } from '@piano/ui'
import { Button } from '@piano/ui/primitives/button'
import {
  sectionHead,
  songOfPastedChart,
  soundingShift,
  soundingSymbol,
  writtenKey,
  type ChartSong,
} from '../model/song-of-pasted-chart'

const EMPTY_PLACE = String.fromCharCode(0xa0)

function Label({ text, value }: { text: string; value?: string }) {
  return (
    <span className="mx-1 flex items-baseline justify-between gap-3">
      <span className="text-footnote font-semibold text-muted-foreground">{text}</span>
      {value ? <span className="text-footnote text-foreground">{value}</span> : null}
    </span>
  )
}

function Slot({
  slot,
  symbol,
  sung,
  onFix,
}: {
  slot: PastedSlot
  symbol: string
  sung: boolean
  onFix: (slot: PastedSlot, typed: string) => void
}) {
  const { t } = useTranslation('songs')
  const head =
    slot.chord === null && slot.at ? (
      <label className="inline-flex py-1">
        <input
          aria-label={t('import.paste.checkLabel')}
          defaultValue={slot.written}
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="done"
          onBlur={(event) => onFix(slot, event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') event.currentTarget.blur()
          }}
          className="field-sizing-content h-9 min-w-12 rounded-control bg-paint-yellow px-2 font-mono text-sm font-bold text-foreground ring-[1.5px] ring-honey-ring ring-inset outline-offset-2"
        />
      </label>
    ) : symbol ? (
      <span className="inline-flex h-[1.3125rem] items-center rounded-[0.3125rem] bg-muted px-[0.4375rem] text-footnote leading-none font-bold whitespace-nowrap">
        {printedSymbol(symbol)}
      </span>
    ) : null
  return (
    <span className="flex max-w-full min-w-0 flex-col">
      <span className="flex min-h-[1.4375em] items-end pr-[0.5em] pb-[0.125em]">{head}</span>
      {sung ? (
        <span className="flex whitespace-pre-wrap">
          <span>{slot.words || EMPTY_PLACE}</span>
          {slot.hyphen ? (
            <span aria-hidden className="grow px-0.5 text-center">
              -
            </span>
          ) : (
            <span> </span>
          )}
        </span>
      ) : null}
    </span>
  )
}

function Line({
  line,
  symbol,
  onFix,
}: {
  line: PastedLine
  symbol: (slot: PastedSlot) => string
  onFix: (slot: PastedSlot, typed: string) => void
}) {
  const sung = line.slots.some((slot) => slot.words !== '')
  return (
    <div className="flex flex-wrap items-end gap-y-2 py-1">
      {line.slots.map((slot, at) => (
        <Slot
          key={slot.at ? `${slot.at.line}:${slot.at.column}:${slot.written}` : at}
          slot={slot}
          symbol={symbol(slot)}
          sung={sung}
          onFix={onFix}
        />
      ))}
      {line.times > 1 ? (
        <span className="self-center text-subhead font-semibold text-muted-foreground tabular-nums">
          ×{line.times}
        </span>
      ) : null}
    </div>
  )
}

export function PasteSheet({
  open,
  text,
  name,
  wide,
  onText,
  onName,
  onBack,
  onClose,
  onCreate,
}: {
  open: boolean
  text: string
  name: string | null
  wide: boolean
  onText: (text: string) => void
  onName: (name: string) => void
  onBack: () => void
  onClose: () => void
  onCreate: (made: ChartSong) => void
}) {
  const { t } = useTranslation('songs')
  const keyName = useKeyName()
  const heading = useSectionHeading()
  const chart = useMemo(() => readPastedChart(text), [text])
  const checks = slotsToCheck(chart).length
  const title = name ?? chart.title ?? ''
  const capo = Number.parseInt(chart.capo ?? '', 10)
  const subtitle =
    [
      capo > 0 ? t('import.paste.writtenFor', { n: capo }) : null,
      chart.tuning ? t('import.paste.tuning', { tuning: chart.tuning }) : null,
    ]
      .filter(Boolean)
      .join(' · ') || null
  const made = useMemo(
    () => (checks === 0 ? songOfPastedChart(chart, title, subtitle) : null),
    [chart, checks, title, subtitle],
  )
  const written = useMemo(() => writtenKey(chart), [chart])
  const sounding = written ? transposedKey(written, pitchClass(soundingShift(chart))) : null
  const symbol = (slot: PastedSlot) =>
    slot.chord && written && sounding ? soundingSymbol(slot.chord, written, sounding) : ''
  const facts = sounding
    ? capo > 0
      ? t('import.paste.capo', { key: keyName(sounding), n: capo })
      : keyName(sounding)
    : undefined
  const fix = (slot: PastedSlot, typed: string) => onText(withSlotWritten(text, slot, typed))
  const preview: ReactNode = (
    <section aria-label={t('import.paste.preview')} className="flex min-w-0 flex-col gap-2">
      <Label text={t('import.paste.preview')} {...(facts ? { value: facts } : {})} />
      {checks > 0 ? (
        <p role="status" className="mx-1 flex items-center gap-2 text-subhead font-semibold">
          <span aria-hidden className="size-2 shrink-0 rounded-pill bg-honey-ring" />
          {t('import.paste.check', { count: checks })}
        </p>
      ) : null}
      <div className="rounded-card bg-card px-4 pt-1 pb-4 text-base text-foreground ring-1 ring-border">
        {chart.sections.length === 0 ? (
          <p className="pt-3 text-subhead text-muted-foreground">{t('import.paste.empty')}</p>
        ) : (
          chart.sections.map((section, s) => (
            <Fragment key={s}>
              <h3 className="pt-5 pb-1 font-sans text-xs font-bold tracking-[0.08em] text-muted-foreground uppercase">
                {heading(sectionHead(section.name))}
                {section.times > 1 ? ` ×${section.times}` : ''}
              </h3>
              {section.lines.map((line, l) => (
                <Line key={l} line={line} symbol={symbol} onFix={fix} />
              ))}
            </Fragment>
          ))
        )}
      </div>
    </section>
  )
  const area = (
    <label className="flex min-w-0 flex-col gap-2">
      <Label text={t('import.paste.chart')} />
      <textarea
        value={text}
        rows={wide ? 20 : 9}
        spellCheck={false}
        autoCapitalize="off"
        autoComplete="off"
        autoCorrect="off"
        wrap="off"
        placeholder={t('import.paste.chartPlaceholder')}
        onChange={(event) => onText(event.target.value)}
        className="resize-y rounded-card bg-card px-4 py-3 font-mono text-sm/[1.45] text-foreground ring-1 ring-border outline-none placeholder:text-muted-foreground"
      />
    </label>
  )
  return (
    <MakeSheet
      open={open}
      onOpenChange={(next) => (next ? null : onClose())}
      title={t('import.paste.action')}
      wide={wide}
      back={<BackButton label={t('import.paste.back')} onClick={onBack} />}
      footer={
        <Button
          size="lg"
          className="w-full"
          disabled={made === null}
          onClick={() => (made ? onCreate(made) : null)}
        >
          {t('import.paste.create')}
        </Button>
      }
    >
      <div className={cn('flex flex-col gap-5', wide && 'pt-1')}>
        <label className="flex flex-col gap-2">
          <Label text={t('import.paste.name')} />
          <input
            value={title}
            maxLength={TITLE_MAX}
            placeholder={t('import.paste.namePlaceholder')}
            enterKeyHint="next"
            onChange={(event) => onName(event.target.value)}
            className="h-13 rounded-card bg-card px-4 text-base text-foreground ring-1 ring-border outline-none placeholder:text-muted-foreground"
          />
        </label>
        {wide ? (
          <div className="grid grid-cols-2 items-start gap-6">
            {area}
            {preview}
          </div>
        ) : (
          <>
            {area}
            {preview}
          </>
        )}
      </div>
    </MakeSheet>
  )
}
