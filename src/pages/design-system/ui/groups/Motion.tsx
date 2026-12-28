import { PageSection } from '@piano/ui'
import { Button } from '@piano/ui/primitives/button'
import { tokens } from '@piano/tokens'
import { Play } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'

const DURATIONS = ['duration-press', 'duration-quick', 'duration-move'] as const
const CURVE_NAME = 'ease-out'
const CURVE = tokens.theme['ease-out']
const [x1 = 0, y1 = 0, x2 = 1, y2 = 1] = (CURVE.match(/[\d.]+/g) ?? []).map(Number)
const SIDE = 100
const CURVE_PATH = `M0 ${SIDE} C${x1 * SIDE} ${SIDE - y1 * SIDE} ${x2 * SIDE} ${SIDE - y2 * SIDE} ${SIDE} 0`

export function Motion() {
  const { t } = useTranslation('design')
  const [across, setAcross] = useState(false)
  return (
    <>
      <PageSection id="durations" title={t('parts.durations')}>
        <div className="flex items-center justify-between gap-6">
          <p className="max-w-prose text-muted-foreground">{t('motion.note')}</p>
          <Button onClick={() => setAcross(!across)}>
            <Play aria-hidden data-icon="inline-start" className="fill-current" />
            {t('motion.run')}
          </Button>
        </div>
        <ul className="flex flex-col">
          {DURATIONS.map((name) => (
            <li
              key={name}
              className="grid gap-x-8 gap-y-3 border-b border-border py-5 md:grid-cols-[18rem_minmax(0,1fr)] md:items-center"
            >
              <span className="flex flex-col gap-1">
                <span className="flex gap-3 font-mono text-footnote">
                  <span className="font-semibold">{name}</span>
                  <span className="text-muted-foreground">{tokens.theme[name]}</span>
                </span>
                <span className="text-sm text-muted-foreground">{t(`motion.use.${name}`)}</span>
              </span>
              <span aria-hidden className="@container block rounded-inner bg-muted">
                <span
                  data-across={across ? '' : undefined}
                  className="block size-10 rounded-inner bg-primary transition-transform ease-out data-across:translate-x-[calc(100cqw-2.5rem)]"
                  style={{ transitionDuration: tokens.theme[name] }}
                />
              </span>
            </li>
          ))}
        </ul>
      </PageSection>
      <PageSection id="curve" title={t('parts.curve')}>
        <div className="flex flex-col gap-8 sm:flex-row sm:items-center">
          <svg
            aria-hidden
            viewBox={`-4 -4 ${SIDE + 8} ${SIDE + 8}`}
            className="size-48 shrink-0 overflow-visible"
          >
            <path
              d={`M0 0 V${SIDE} H${SIDE}`}
              className="fill-none stroke-border"
              vectorEffect="non-scaling-stroke"
            />
            <path
              d={CURVE_PATH}
              className="fill-none stroke-primary"
              strokeWidth={4}
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          <div className="flex max-w-prose flex-col gap-2">
            <p className="font-mono text-footnote font-semibold">{CURVE_NAME}</p>
            <p className="font-mono text-footnote text-muted-foreground">{CURVE}</p>
            <p>{t('motion.curveNote')}</p>
          </div>
        </div>
      </PageSection>
    </>
  )
}
