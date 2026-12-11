import { useMemo } from 'react'
import {
  selectChords,
  selectScoreView,
  useSettings,
  useSettingsStoreApi,
} from '@/entities/settings'
import { setScoreView } from '@/features/set-preference'
import { PinnedKeyboard, useFoldKeys } from '@/features/live-keyboard'
import { useMediaQuery } from '@/shared/lib'
import { isBlackKey, type Midi } from '@/shared/lib/music'
import { Pinned, type ShownKeys } from '@/shared/ui'
import { PianoHands, type KeyTag } from '@/widgets/piano-hands'
import { chordKeyLabels } from '../model/chord-labels'
import { framedChord } from '../model/chord-range'
import { chordPerformance, viewChord, type ChordView } from '../model/chord-view'

const STAGE_HEIGHT = { phone: 220, laptop: 286 } as const

export function ChordStage({ chord, shown }: { chord: ChordView; shown: ShownKeys }) {
  const { hands } = useSettings(selectScoreView)
  const settings = useSettingsStoreApi()
  const notes = useMemo(() => chordPerformance(chord), [chord])
  const { labels, range, rangeFrom, angle, handsOnKeys } = useSettings(selectChords)
  const { held, tags } = useMemo(() => {
    const { placed, fingers } = viewChord(chord)
    const keys = [...placed.lh, ...placed.rh]
    const labelled = chordKeyLabels(placed, fingers, labels)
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
  }, [chord, labels])
  const { folded } = useFoldKeys()
  const laptop = useMediaQuery('(min-width: 48rem)')
  const framed = framedChord(chord, range, rangeFrom)
  if (folded) return null
  if (!hands)
    return (
      <PinnedKeyboard
        shown={{ ...shown, keys: [...shown.keys, framed.low, framed.high] }}
        place="top"
      />
    )
  return (
    <Pinned bleed className="vt-keys -mt-4">
      <PianoHands
        height={laptop ? STAGE_HEIGHT.laptop : STAGE_HEIGHT.phone}
        notes={notes}
        perSecond={1}
        now={() => 0}
        playing={false}
        held={held}
        pressedPaint="tone"
        tags={tags}
        marks={shown.marks}
        wrong={undefined}
        faded={null}
        range={framed}
        angle={angle}
        handsShown={handsOnKeys}
        onShowKeys={() => setScoreView(settings, { hands: false })}
      />
    </Pinned>
  )
}
