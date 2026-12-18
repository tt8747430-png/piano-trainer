import { AudioWaveform, Hand, RotateCcw } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { figureBook, usePatternsRepository, requirePattern } from '@/entities/pattern'
import { localText, useLocale } from '@/shared/i18n'
import type { Figure } from '@/shared/lib/arrangement'
import { cn } from '@/shared/lib'
import { Group, Labelled, OpensMark, PAINT } from '@/shared/ui'
import { Button } from '@/shared/ui/primitives/button'
import { FigureRoll } from './FigureRoll'
import { InversionField } from './InversionField'
import { useSetup, type SetupPage } from './setup-context'
import { SETUP_PAGE_HOOK } from './dom-hooks'

function HandFigure({
  page,
  label,
  name,
  figure,
  changed,
  onReset,
}: {
  page: Extract<SetupPage, 'rh' | 'lh'>
  label: string
  name: string
  figure: Figure | null
  changed: boolean
  onReset: () => void
}) {
  const { t } = useTranslation('player')
  return (
    <div className="flex min-w-0 items-stretch">
      <HandButton page={page} label={label} name={name} figure={figure} changed={changed} />
      {changed ? (
        <button
          type="button"
          aria-label={t('ownFigureOf', { hand: label })}
          title={t('ownFigureOf', { hand: label })}
          onClick={onReset}
          className="grid w-12 shrink-0 place-items-center border-l border-hairline text-muted-foreground transition-colors duration-quick hover:duration-0 ease-out hover:bg-muted hover:text-foreground focus-visible:-outline-offset-3"
        >
          <RotateCcw aria-hidden className="size-5" />
        </button>
      ) : null}
    </div>
  )
}

function HandButton({
  page,
  label,
  name,
  figure,
  changed,
}: {
  page: Extract<SetupPage, 'rh' | 'lh'>
  label: string
  name: string
  figure: Figure | null
  changed: boolean
}) {
  const { t } = useTranslation('player')
  const { openPage } = useSetup()
  return (
    <button
      type="button"
      {...SETUP_PAGE_HOOK.on(page)}
      aria-label={t(changed ? 'partChosenSaid' : 'partSaid', { hand: label, name })}
      onClick={() => openPage(page)}
      className="flex min-h-16 min-w-0 flex-1 items-center gap-3 px-3 py-2 text-left transition-colors duration-quick hover:duration-0 ease-out hover:bg-muted focus-visible:-outline-offset-3"
    >
      <Hand
        aria-hidden
        className={cn('size-5 shrink-0 text-muted-foreground', page === 'lh' && '-scale-x-100')}
      />
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-2 text-sm text-muted-foreground">
          {label}
          {changed ? (
            <span className="rounded-pill bg-muted px-2 text-xs font-semibold text-foreground">
              {t('yourPart')}
            </span>
          ) : null}
        </span>
        <span className="block font-semibold text-pretty">{name}</span>
      </span>
      {figure ? <FigureRoll hand={page} figure={figure} className="text-muted-foreground" /> : null}
      <OpensMark />
    </button>
  )
}

const changedHands = ({ lh, rh }: { lh: unknown; rh: unknown }) =>
  lh !== null && rh !== null ? 'both' : lh !== null ? 'lh' : rh !== null ? 'rh' : null

export function PatternCard({
  headed = true,
  inversion = true,
  children,
}: {
  headed?: boolean
  inversion?: boolean
  children?: ReactNode
}) {
  const { t } = useTranslation('player')
  const locale = useLocale()
  const { figures, openPage, onFigures } = useSetup()
  const patterns = usePatternsRepository()
  const pattern = figures.pattern === 'chart' ? null : requirePattern(patterns, figures.pattern)
  const name = pattern ? localText(pattern.name, locale) : t('fromChart')
  const changed = changedHands(figures)
  const left = figures.lh
    ? figureBook().lh.get(figures.lh)
    : pattern
      ? figureBook().lh.get(pattern.lh)
      : null
  const right = figures.rh
    ? figureBook().rh.get(figures.rh)
    : pattern
      ? figureBook().rh.get(pattern.rh)
      : null
  const parts = (
    <>
      <section aria-label={t('pattern')}>
        <Labelled label={t('pattern')} info={t('patternAbout')}>
          <div className="overflow-hidden card">
            <button
              type="button"
              {...SETUP_PAGE_HOOK.on('pattern')}
              aria-label={
                changed
                  ? t('patternChangedSaid', { name, context: changed })
                  : t('patternSaid', { name })
              }
              onClick={() => openPage('pattern')}
              className="flex min-h-16 w-full items-center gap-3 px-3 py-2 text-left transition-colors duration-quick hover:duration-0 ease-out hover:bg-muted focus-visible:-outline-offset-3"
            >
              <span
                aria-hidden
                className={cn(
                  'grid size-12 shrink-0 place-items-center rounded-control',
                  PAINT.yellow.fill,
                  PAINT.yellow.ink,
                )}
              >
                <AudioWaveform className="size-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-lg font-semibold">
                  {changed ? t('yourMix', { pattern: name }) : name}
                </span>
                {changed ? (
                  <span className="block text-sm font-semibold text-pretty">
                    {t(`changed.${changed}`)}
                  </span>
                ) : null}
              </span>
              <OpensMark />
            </button>
            <div className="grid rows-hairline border-t border-hairline">
              <HandFigure
                page="lh"
                label={t('lh')}
                name={left ? localText(left.name, locale) : t('fromChart')}
                figure={left?.figure ?? null}
                changed={figures.lh !== null}
                onReset={() => onFigures({ lh: undefined })}
              />
              <HandFigure
                page="rh"
                label={t('rh')}
                name={right ? localText(right.name, locale) : t('fromChart')}
                figure={right?.figure ?? null}
                changed={figures.rh !== null}
                onReset={() => onFigures({ rh: undefined })}
              />
            </div>
          </div>
          {changed ? (
            <Button
              variant="outline"
              className="self-start"
              onClick={() => onFigures({ lh: undefined, rh: undefined })}
            >
              <RotateCcw data-icon="inline-start" aria-hidden />
              {t('backToPattern')}
            </Button>
          ) : null}
        </Labelled>
      </section>
      {inversion ? <InversionField /> : null}
      {children}
    </>
  )
  return headed ? (
    <Group surface="bare" title={t('accompaniment')} className="gap-5">
      {parts}
    </Group>
  ) : (
    <div className="flex flex-col gap-5">{parts}</div>
  )
}
