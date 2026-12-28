import { unmarked } from '@piano/ui/music'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { chordSymbol, type Key } from '@piano/music'
import { chordsMusic } from '../model/chords-music'
import type { MusicSize } from '../model/music-lines'
import { STAFF_TEMPO } from '../model/example-sounds'
import { voicedShown } from '../model/marks'
import type { ProgressionPlayback } from './use-progression'
import { WrittenMusic } from './WrittenMusic'

export function ProgressionStaff({
  progression: { chords, voiced, onShow },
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
          keys: voiced[place] ?? [],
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
      captions={chords.map(({ caption }) => caption)}
      keysAt={(place) => {
        const chord = chords[place]?.chord
        const keys = voiced[place] ?? []
        return chord ? voicedShown(chord, keys) : unmarked(keys)
      }}
      onShow={onShow}
    />
  )
}
