import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { chordSymbol, type HandKeys, type Key } from '@piano/music'
import { chordsMusic } from '../model/chords-music'
import type { MusicSize } from '../model/music-lines'
import { STAFF_TEMPO } from '../model/example-sounds'
import { voicedShown } from '../model/marks'
import type { ProgressionPlayback } from './use-progression'
import { WrittenMusic } from './WrittenMusic'

const NO_KEYS: HandKeys = { lh: [], rh: [] }

export function ProgressionStaff({
  progression: { chords, voiced, playing, sounding, onShow },
  musicKey,
  size = 'example',
}: {
  progression: ProgressionPlayback
  musicKey?: Key | undefined
  size?: MusicSize
}) {
  const { t } = useTranslation('music')
  const music = useMemo(
    () =>
      chordsMusic(
        chords.map(({ chord, symbol = chordSymbol(chord) }, place) => ({
          chord,
          symbol,
          hands: voiced[place] ?? NO_KEYS,
        })),
        musicKey ? { key: musicKey } : {},
      ),
    [chords, musicKey, voiced],
  )
  return (
    <WrittenMusic
      music={music}
      tempo={STAFF_TEMPO}
      size={size}
      label={t('rowChords')}
      shows={size === 'subject' ? 'notes' : 'names'}
      sounding={
        playing === null || sounding === null ? null : (music.bars[sounding]?.startTick ?? null)
      }
      captions={chords.map(({ caption }) => caption)}
      keysAt={(place) => {
        const chord = chords[place]?.chord
        const hands = voiced[place]
        return chord && hands ? voicedShown(chord, hands) : undefined
      }}
      onShow={onShow}
    />
  )
}
