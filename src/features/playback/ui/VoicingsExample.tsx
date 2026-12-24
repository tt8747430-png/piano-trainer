import { useEffect, useEffectEvent, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { parseChordSymbol, type Key, type Midi } from '@/shared/lib/music'
import { notate } from '@/shared/lib/notation'
import {
  chordSounds,
  voicingKeys,
  voicingsMusic,
  walkSounds,
  type WrittenVoicing,
} from '@/shared/lib/schedule'
import { usePlayback, usePlayhead } from '@/shared/lib/services'
import { ChordButton, PlayButton, type ShownKeys, unmarked } from '@/shared/ui'
import { satbShown, VOICES } from '../model/satb'
import { TappableStaff } from './TappableStaff'
import { ROW_TEMPO } from '../model/example-sounds'

const STAFF_TEMPO = 120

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
  const music = useMemo(() => voicingsMusic(voicings, musicKey), [voicings, musicKey])
  const score = useMemo(() => notate(music), [music])
  const shownAt = (place: number, before?: readonly Midi[]): ShownKeys => {
    const own = keys[place] ?? []
    const symbol = voicings[place]?.symbol
    return satb && symbol ? satbShown(parseChordSymbol(symbol), own, before) : unmarked(own)
  }
  const onsets = useMemo(() => keys.map((_, place) => (place * 2 * 60) / ROW_TEMPO), [keys])
  const walking = usePlayhead(playback.playing === 'row' ? playback.handle : null, onsets)
  const follow = useEffectEvent((place: number) =>
    onFollow(shownAt(place, place > 0 ? keys[place - 1] : undefined)),
  )
  useEffect(() => {
    if (satb && walking !== null) follow(walking)
  }, [satb, walking])
  const playRow = () => {
    onShow(satb ? shownAt(0) : unmarked(keys.flat()))
    playback.toggle('row', () => walkSounds(keys, { arpeggio: false, tempo: ROW_TEMPO }))
  }
  return (
    <div className="flex flex-col gap-3">
      <ul aria-label={t('rowChords')} className="grid grid-cols-4 gap-2">
        {voicings.map(({ symbol, caption, degrees }, place) => (
          <li key={`${place} ${symbol}`} className="grid">
            <ChordButton
              symbol={symbol}
              numeral={caption}
              detail={degrees}
              playing={playback.playing === place}
              onClick={() => {
                const own = keys[place] ?? []
                onShow(shownAt(place))
                playback.toggle(place, () => chordSounds(own, { arpeggio: false }))
              }}
            />
          </li>
        ))}
      </ul>
      <div className="flex items-center gap-3">
        <div className="min-w-0 flex-1 overflow-x-auto overscroll-x-contain scrollbar-none">
          <TappableStaff
            music={music}
            score={score}
            tempo={STAFF_TEMPO}
            voices={satb ? VOICES : undefined}
            onShow={onShow}
          />
        </div>
        <PlayButton label={t('play')} playing={playback.playing === 'row'} onClick={playRow} />
      </div>
    </div>
  )
}
