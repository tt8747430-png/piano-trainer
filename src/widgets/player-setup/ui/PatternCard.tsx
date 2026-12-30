import { PAGE_TILES } from '@piano/ui/music'
import { Hand, RotateCcw } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { figureBook, usePatternsRepository, requirePattern } from '@/entities/pattern'
import { localText } from '@/shared/i18n'
import type { Figure } from '@piano/music/arrangement'
import { cn, useLocale } from '@piano/ui/lib'
import { Group, Field, Button, Row } from '@piano/ui'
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
  const { openPage } = useSetup()
  return (
    <Row
      {...SETUP_PAGE_HOOK.on(page)}
      aria-label={t(changed ? 'partChosenSaid' : 'partSaid', { hand: label, name })}
      lead={
        <span className="grid w-11 shrink-0 place-items-center text-muted-foreground large-text:w-auto">
          <Hand aria-hidden className={cn('size-5', page === 'lh' && '-scale-x-100')} />
        </span>
      }
      title={name}
      detail={changed ? [label, t('yourPart')].join(' · ') : label}
      trailing={
        figure ? <FigureRoll hand={page} figure={figure} className="text-muted-foreground" /> : null
      }
      opens
      onClick={() => openPage(page)}
      controls={
        changed ? (
          <Button icon={RotateCcw} label={t('ownFigureOf', { hand: label })} onClick={onReset} />
        ) : null
      }
    />
  )
}

const changedHands = ({ lh, rh }: { lh: unknown; rh: unknown }) =>
  lh !== null && rh !== null ? 'both' : lh !== null ? 'lh' : rh !== null ? 'rh' : null

export function PatternCard() {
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
  return (
    <Group surface="bare" title={t('accompaniment')}>
      <div className="flex flex-col gap-6">
        <section aria-label={t('pattern')}>
          <Field label={t('pattern')} info={t('patternAbout')}>
            <Group>
              <Row
                {...SETUP_PAGE_HOOK.on('pattern')}
                aria-label={
                  changed
                    ? t('patternChangedSaid', { name, context: changed })
                    : t('patternSaid', { name })
                }
                size="place"
                {...PAGE_TILES.patterns}
                title={changed ? t('yourMix', { pattern: name }) : name}
                detail={changed ? t(`changed.${changed}`) : undefined}
                opens
                onClick={() => openPage('pattern')}
              />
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
            </Group>
            {changed ? (
              <Button
                tone="outline"
                icon={RotateCcw}
                className="self-start"
                onClick={() => onFigures({ lh: undefined, rh: undefined })}
              >
                {t('backToPattern')}
              </Button>
            ) : null}
          </Field>
        </section>
        <InversionField />
      </div>
    </Group>
  )
}
