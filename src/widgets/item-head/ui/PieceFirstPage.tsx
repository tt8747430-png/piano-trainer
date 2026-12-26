import { useMemo, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { Credits, entryTitles, shownCredits, type Piece, openingScore } from '@/entities/piece'
import { useLocale } from '@/shared/i18n'
import { useElementSize } from '@/shared/lib'
import { LazyScoreView } from '@/shared/ui'
import { LabelRow, labelRow, labelScale } from '@/shared/ui/score'

const NARROW_WIDTH = 330

const NARROWEST_WIDTH = 200

const LINES = 3

const OPENING = 8

const SCALE = 0.8

export function PieceFirstPage({ piece }: { piece: Piece }) {
  const { t } = useTranslation('piece')
  const locale = useLocale()
  const box = useRef<HTMLDivElement>(null)
  const { width } = useElementSize(box)
  const score = useMemo(() => openingScore(piece, OPENING), [piece])
  const barsALine = width < NARROWEST_WIDTH ? 1 : width < NARROW_WIDTH ? 2 : 3
  const lines = Array.from({ length: LINES }, (_, index) => ({
    ...score,
    measures: score.measures.slice(index * barsALine, (index + 1) * barsALine),
  })).filter((line) => line.measures.length > 0)
  const time = score.measures[0]?.time
  const credits = shownCredits(piece)
  const scale = SCALE
  const row = labelRow(true, scale)
  return (
    <figure
      role="img"
      aria-label={t('firstPage')}
      className="card flex flex-col gap-1 p-4 shadow-[0_0_0_1px_var(--color-border),0_14px_30px_-18px_color-mix(in_oklab,var(--shade)_45%,transparent)]"
    >
      <div aria-hidden className="flex flex-col gap-0.5">
        <span className="text-center font-display text-lg">
          {entryTitles(piece, locale).primary}
        </span>
        {credits.length > 0 ? (
          <Credits
            credits={credits}
            className="truncate text-right text-xs text-muted-foreground"
          />
        ) : null}
      </div>
      <div ref={box} aria-hidden className="flex flex-col">
        {width > 0
          ? lines.map((line, index) => (
              <div key={index} style={{ paddingTop: row }}>
                <LazyScoreView
                  score={line}
                  scale={scale}
                  fill={width}
                  {...(index > 0 && time ? { timeBefore: time } : {})}
                >
                  {(layout) => (
                    <LabelRow
                      layout={layout}
                      labels={[]}
                      headings={[]}
                      chords={line.measures.flatMap((measure) =>
                        measure.chords.map(({ tick, symbol, look }) => ({
                          startTick: tick,
                          symbol,
                          ...(look ? { look } : {}),
                        })),
                      )}
                      meter={line.meter}
                      row={row}
                      size={labelScale(scale)}
                    />
                  )}
                </LazyScoreView>
              </div>
            ))
          : null}
      </div>
    </figure>
  )
}
