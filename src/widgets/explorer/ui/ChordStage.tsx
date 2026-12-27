import { useMemo } from 'react'
import {
  selectChords,
  selectScoreView,
  useSettings,
  useSettingsStoreApi,
} from '@/entities/settings'
import { setChords, setScoreView } from '@/features/preferences'
import { LiveHands, ScreenKeyboard, useFoldKeys } from '@/features/playback'
import { useNoteSpelling } from '@/shared/i18n'
import { PAST_PHONE, useMediaQuery } from '@piano/ui/lib'
import { isBlackKey, type Midi } from '@/shared/lib/music'
import { type ShownKeys, type KeyTag } from '@/shared/ui'
import { chordKeyLabels } from '../model/chord-labels'
import { framedChord } from '../model/chord-range'
import { chordPerformance, viewChord, type ChordView } from '../model/chord-view'

const STAGE_HEIGHT = { phone: 220, laptop: 286 } as const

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
  const { folded } = useFoldKeys()
  const laptop = useMediaQuery(PAST_PHONE)
  const framed = framedChord(chord, range, rangeFrom)
  if (folded) return null
  if (!hands)
    return (
      <ScreenKeyboard
        shown={{ ...shown, keys: [...shown.keys, framed.low, framed.high] }}
        place="page"
      />
    )
  return (
    <div className="vt-keys -mx-gutter landscape-phone:mr-beside-floating">
      <LiveHands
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
        onAngle={(next) => setChords(settings, { angle: next })}
        handsShown={handsOnKeys}
        onShowKeys={() => setScoreView(settings, { hands: false })}
      />
    </div>
  )
}
