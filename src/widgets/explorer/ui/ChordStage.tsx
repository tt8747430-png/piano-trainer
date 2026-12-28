import type { ShownKeys, KeyTag } from '@piano/ui/music'
import { useMemo } from 'react'
import {
  selectChords,
  selectScoreView,
  useSettings,
  useSettingsStoreApi,
} from '@/entities/settings'
import { setChords, setScoreView } from '@/features/preferences'
import { Piano } from '@/features/playback'
import { useNoteSpelling } from '@piano/ui/lib'
import { isBlackKey, type Midi } from '@piano/music'
import { chordKeyLabels } from '../model/chord-labels'
import { framedChord } from '../model/chord-range'
import { chordPerformance, viewChord, type ChordView } from '../model/chord-view'

export function ChordStage({ chord, shown }: { chord: ChordView; shown: ShownKeys }) {
  const { hands } = useSettings(selectScoreView)
  const settings = useSettingsStoreApi()
  const spell = useNoteSpelling()
  const notes = useMemo(() => chordPerformance(chord), [chord])
  const { labels, range, rangeFrom, angle, handsOnKeys } = useSettings(selectChords)
  const { held, tags } = useMemo(() => {
    const { placed, fingers } = viewChord(chord)
    const keys = [...placed.lh, ...placed.rh]
    const labelled = chordKeyLabels(placed, fingers, labels, spell)
    return {
      held: new Set<Midi>(keys.map((key) => key.midi)),
      tags: keys
        .filter((key, at) => keys.findIndex((other) => other.midi === key.midi) === at)
        .filter((key) => labelled.get(key.midi))
        .map((key): KeyTag => ({
          key: key.midi,
          black: isBlackKey(key.midi),
          label: labelled.get(key.midi) ?? '',
          colour: `var(--role-${key.tone.role})`,
        })),
    }
  }, [chord, labels, spell])
  const framed = framedChord(chord, range, rangeFrom)
  const frame = { from: framed.low, to: framed.high }
  if (!hands)
    return <Piano place="page" keys={[...shown.keys, frame.from, frame.to]} marks={shown.marks} />
  return (
    <Piano
      place="page"
      range={frame}
      marks={shown.marks}
      hands={{
        notes,
        held,
        pressedPaint: 'tone',
        tags,
        angle,
        onAngle: (next) => setChords(settings, { angle: next }),
        handsShown: handsOnKeys,
        onShowKeys: () => setScoreView(settings, { hands: false }),
      }}
    />
  )
}
