import { Play, Square } from 'lucide-react'
import { useId, useLayoutEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useLocale } from '@/shared/i18n'
import { useElementSize } from '@/shared/lib'
import { INTERVALS, spanInterval } from '@/shared/lib/music'
import type { notate } from '@/shared/lib/notation'
import { InfoTip } from '@piano/ui'
import { LazyScoreView } from '@/shared/ui'
import { Button } from '@piano/ui/primitives/button'
import { INVERSIONS, type RowInterval } from '../model/interval-rows'
import { intervalSongs } from '../model/interval-songs'
import { useIntervalName } from './use-interval-name'

const STAFF_WIDTH = 343
const CLEF_ROOM = 14
const BELOW_TOP_LINE = 78
const TOP_LINE_KEY = 77
const ROOM_A_KEY = 35 / 12

const roomAbove = (highest: number) => CLEF_ROOM + Math.max(0, highest - TOP_LINE_KEY) * ROOM_A_KEY

function TopLine({ at, onAt }: { at: number; onAt: (at: number) => void }) {
  useLayoutEffect(() => onAt(at), [at, onAt])
  return null
}

export function IntervalHero({
  name,
  score,
  highest,
  playing,
  onPlay,
}: {
  name: RowInterval
  score: ReturnType<typeof notate>
  highest: number
  playing: boolean
  onPlay: () => void
}) {
  const { t } = useTranslation('practice')
  const intervalChosenId = useId()
  const locale = useLocale()
  const staff = useRef<HTMLElement>(null)
  const { width } = useElementSize(staff)
  const [topLine, setTopLine] = useState<number>()
  const above = roomAbove(highest)
  const said = useIntervalName()
  const { title } = said(name)
  const songs = intervalSongs(name)
  const inverse = INVERSIONS[name]
  const facts: { label: string; value: string }[] = []
  if (songs?.down)
    facts.push({ label: t('intervals.songsDown'), value: songs.down[locale].join(' · ') })
  if (inverse) facts.push({ label: t('intervals.inverts'), value: said(inverse).title })
  const { semitones } = INTERVALS[name]
  const heard =
    songs?.up[locale][0] ??
    (semitones === 24
      ? t('intervals.twoOctaves')
      : semitones > 12
        ? t('intervals.octaveWider', {
            name: said(spanInterval(semitones - 12)).title.toLocaleLowerCase(locale),
          })
        : undefined)
  return (
    <section aria-labelledby={intervalChosenId} className="flex flex-col gap-2 lg:gap-3">
      <div className="flex items-center gap-0.5">
        <h2 id={intervalChosenId} className="subject-title">
          {title}
        </h2>
        <InfoTip name={title} className="ms-1.5 [&_svg]:size-5">
          <div className="flex flex-col gap-3">
            <p className="text-pretty">{t(`intervals.meaning.${name}`)}</p>
            <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1.5 large-text:grid-cols-1 large-text:gap-y-0.5">
              {facts.map(({ label, value }) => (
                <div key={label} className="contents">
                  <dt className="text-muted-foreground">{label}</dt>
                  <dd className="font-semibold wrap-break-word">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </InfoTip>
      </div>
      <figure className="flex flex-col gap-3">
        <section
          ref={staff}
          aria-label={t('intervals.written')}
          className="mx-auto flex w-full max-w-140 min-w-40 items-start justify-center"
          style={{
            aspectRatio: STAFF_WIDTH / (above + BELOW_TOP_LINE),
            paddingTop:
              topLine === undefined ? 0 : Math.max(0, (width / STAFF_WIDTH) * above - topLine),
          }}
        >
          {width > 0 ? (
            <LazyScoreView score={score} fill={width} scale={width / STAFF_WIDTH}>
              {(layout) => <TopLine at={layout.staffTop} onAt={setTopLine} />}
            </LazyScoreView>
          ) : null}
        </section>
        <div className="flex items-center gap-3">
          <div className="flex min-w-0 flex-1 flex-col">
            {heard ? (
              <>
                <span className="text-sm text-muted-foreground">{t('intervals.soundsLike')}</span>
                <span className="font-semibold">{heard}</span>
              </>
            ) : null}
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="shrink-0 bg-muted hover:bg-muted/70"
            aria-label={t('intervals.play', { name: title })}
            aria-pressed={playing}
            onClick={onPlay}
          >
            {playing ? (
              <Square aria-hidden className="size-3.5 fill-current" />
            ) : (
              <Play aria-hidden className="size-3.5 fill-current" />
            )}
          </Button>
        </div>
      </figure>
    </section>
  )
}
