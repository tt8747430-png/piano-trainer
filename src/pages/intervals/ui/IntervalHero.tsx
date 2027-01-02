import { useLocale } from '@piano/ui/lib'
import { useTranslation } from 'react-i18next'
import { INTERVALS, spanInterval } from '@piano/music'
import type { TimedMusic } from '@piano/music/notation'
import { useStruckTick, WrittenMusic } from '@/features/playback'
import { Group, PlayButton } from '@piano/ui'
import type { IntervalWay } from '@/shared/lib/schedule'
import { INVERSIONS, type RowInterval } from '../model/interval-rows'
import { intervalSongs } from '../model/interval-songs'
import { useIntervalName } from './use-interval-name'

const NOTE_TEMPO = 120

export function IntervalHero({
  name,
  way,
  music,
  playing,
  onPlay,
}: {
  name: RowInterval
  way: IntervalWay
  music: TimedMusic
  playing: boolean
  onPlay: () => void
}) {
  const { t } = useTranslation(['practice', 'music'])
  const locale = useLocale()
  const said = useIntervalName()
  const { title } = said(name)
  const songs = intervalSongs(name)
  const inverse = INVERSIONS[name]
  const sounding = useStruckTick(music, playing)
  const facts: { label: string; value: string }[] = []
  if (songs?.down)
    facts.push({ label: t('intervals.songsDown'), value: songs.down[locale].join(' · ') })
  if (inverse) facts.push({ label: t('intervals.inverts'), value: said(inverse).title })
  const { semitones } = INTERVALS[name]
  const heard =
    (way === 'down' ? songs?.down : songs?.up)?.[locale][0] ??
    (semitones === 24
      ? t('intervals.twoOctaves')
      : semitones > 12
        ? t('intervals.octaveWider', {
            name: said(spanInterval(semitones - 12)).title.toLocaleLowerCase(locale),
          })
        : undefined)
  return (
    <Group
      surface="bare"
      level="subject"
      title={title}
      info={
        <div className="flex flex-col gap-3">
          <p className="text-pretty">{t(`intervals.meaning.${name}`)}</p>
          <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2 large-text:grid-cols-1 large-text:gap-y-1">
            {facts.map(({ label, value }) => (
              <div key={label} className="contents">
                <dt className="text-muted-foreground">{label}</dt>
                <dd className="font-semibold wrap-break-word">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      }
    >
      <figure className="staff-card">
        <WrittenMusic
          size="subject"
          label={t('intervals.written')}
          music={music}
          tempo={NOTE_TEMPO}
          shows="notes"
          sounding={sounding}
        />
        <div className="flex items-center gap-3 px-1">
          <div className="flex min-w-0 flex-1 flex-col">
            <span className="text-sm text-muted-foreground tabular-nums">
              {t('music:intervalCard.semitones', { n: semitones })}
            </span>
            {heard ? (
              <span>
                {t('intervals.soundsLike')} <span className="font-semibold">{heard}</span>
              </span>
            ) : null}
          </div>
          <PlayButton
            label={t('intervals.play', { name: title })}
            playing={playing}
            onPlay={onPlay}
          />
        </div>
      </figure>
    </Group>
  )
}
