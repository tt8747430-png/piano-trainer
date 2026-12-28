import { NO_KEYS, type ShownKeys } from '@piano/ui/music'
import { cn } from '@piano/ui/lib'
import { useEffect, useEffectEvent, useMemo, Fragment } from 'react'
import { useTranslation } from 'react-i18next'
import { parseChordSymbol, type Key, type Midi, printedSymbol } from '@piano/music'
import {
  chordSounds,
  voicingKeys,
  voicingsMusic,
  walkSounds,
  type WrittenVoicing,
} from '@/shared/lib/schedule'
import { usePlayback, usePlayhead } from '@/shared/lib/services'
import { PlayButton } from '@piano/ui'
import { voicingShown } from '../model/marks'
import { satbShown, VOICES } from '../model/satb'
import { staffLines } from '../model/staff-lines'
import { TappableLines } from './TappableLines'
import { ROW_TEMPO } from '../model/example-sounds'

const EMPTY_HAND = /^\s*\|\s*|\s*\|\s*$/g

function VoicingFace({
  symbol,
  numeral,
  detail,
}: {
  symbol: string
  numeral: string | undefined
  detail: string | undefined
}) {
  return (
    <>
      <span
        className={cn(
          'max-w-full leading-tight font-semibold whitespace-normal wrap-anywhere',
          symbol.length > 7 ? 'text-base' : symbol.length > 5 ? 'text-lg' : 'text-xl',
        )}
      >
        {printedSymbol(symbol)
          .split(/(?=\()/)
          .map((part, at) => (
            <Fragment key={at}>
              {at > 0 ? <wbr /> : null}
              {part}
            </Fragment>
          ))}
      </span>
      {numeral ? (
        <span className="max-w-full text-sm text-balance text-muted-foreground in-aria-pressed:text-current">
          {printedSymbol(numeral)}
        </span>
      ) : null}
      {detail ? (
        <span
          data-detail=""
          className="max-w-full text-xs text-balance text-muted-foreground in-aria-pressed:text-current"
        >
          {detail}
        </span>
      ) : null}
    </>
  )
}

export function VoicingsExample({
  voicings,
  musicKey,
  satb = false,
  onShow,
  onFollow = onShow,
}: {
  voicings: readonly WrittenVoicing[]
  musicKey?: Key | undefined
  satb?: boolean
  onShow: (shown: ShownKeys) => void
  onFollow?: (shown: ShownKeys) => void
}) {
  const { t } = useTranslation('music')
  const playback = usePlayback<number | 'row'>()
  const keys = useMemo(() => voicings.map(({ hands }) => voicingKeys(hands)), [voicings])
  const lines = useMemo(
    () => staffLines(voicings, (shown) => voicingsMusic(shown, musicKey)),
    [voicings, musicKey],
  )
  const shownAt = (place: number, before?: readonly Midi[]): ShownKeys => {
    const voicing = voicings[place]
    if (!voicing) return NO_KEYS
    return satb
      ? satbShown(parseChordSymbol(voicing.symbol), keys[place] ?? [], before)
      : voicingShown(voicing, musicKey)
  }
  const onsets = useMemo(() => keys.map((_, place) => (place * 2 * 60) / ROW_TEMPO), [keys])
  const walking = usePlayhead(playback.playing === 'row' ? playback.handle : null, onsets)
  const follow = useEffectEvent((place: number) =>
    onFollow(shownAt(place, place > 0 ? keys[place - 1] : undefined)),
  )
  useEffect(() => {
    if (walking !== null) follow(walking)
  }, [walking])
  const playRow = () => {
    onShow(shownAt(0))
    playback.toggle('row', () => walkSounds(keys, { arpeggio: false, tempo: ROW_TEMPO }))
  }
  return (
    <div className="flex flex-col gap-3">
      <ul
        aria-label={t('rowChords')}
        className={cn(
          'grid gap-2',
          voicings.some(({ degrees }) => degrees)
            ? 'grid-cols-[repeat(auto-fill,minmax(max(6.5rem,(100%-1.5rem)/4),1fr))]'
            : 'grid-cols-4',
        )}
      >
        {voicings.map(({ symbol, caption, degrees }, place) => (
          <li key={`${place} ${symbol}`} className="grid">
            <PlayButton
              label={[symbol, caption]
                .filter(Boolean)
                .map((each) => printedSymbol(each ?? ''))
                .join(' ')}
              playing={playback.playing === place}
              className="min-h-16 px-1"
              onPlay={() => {
                const own = keys[place] ?? []
                onShow(shownAt(place))
                playback.toggle(place, () => chordSounds(own, { arpeggio: false }))
              }}
            >
              <VoicingFace
                symbol={symbol}
                numeral={caption}
                detail={degrees?.replace(EMPTY_HAND, '')}
              />
            </PlayButton>
          </li>
        ))}
      </ul>
      <div className="flex items-center gap-3">
        <div className="min-w-0 flex-1 lg:flex-initial">
          <TappableLines
            lines={lines}
            voices={satb ? VOICES : undefined}
            shownAt={shownAt}
            onShow={onShow}
          />
        </div>
        <PlayButton label={t('play')} playing={playback.playing === 'row'} onPlay={playRow} />
      </div>
    </div>
  )
}
