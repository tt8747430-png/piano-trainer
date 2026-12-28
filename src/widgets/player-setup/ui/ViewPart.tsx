import { Row } from '@piano/ui'
import { useTranslation } from 'react-i18next'
import {
  selectPractice,
  selectScoreView,
  useSettings,
  useSettingsStoreApi,
} from '@/entities/settings'
import { setPracticeToggle, setScoreView } from '@/features/preferences'
import type { SheetPart } from '../model/score-parts'

function usePart(part: SheetPart): readonly [boolean, (on: boolean) => void] {
  const store = useSettingsStoreApi()
  const view = useSettings(selectScoreView)
  const practice = useSettings(selectPractice)
  switch (part) {
    case 'chordSymbols':
      return [view.chordSymbols, (chordSymbols) => setScoreView(store, { chordSymbols })]
    case 'lyrics':
      return [view.lyrics, (lyrics) => setScoreView(store, { lyrics })]
    case 'positions':
      return [practice.positions, (on) => setPracticeToggle(store, 'positions', on)]
    case 'fingers':
      return [practice.fingerNumbers, (on) => setPracticeToggle(store, 'fingerNumbers', on)]
    case 'noteNames':
      return [practice.namedNotes, (on) => setPracticeToggle(store, 'namedNotes', on)]
    case 'noteColours':
      return [view.noteColours, (noteColours) => setScoreView(store, { noteColours })]
    case 'shapeNotes':
      return [view.shapeNotes, (shapeNotes) => setScoreView(store, { shapeNotes })]
    case 'voiceColours':
      return [view.voiceColours, (voiceColours) => setScoreView(store, { voiceColours })]
    case 'annotations':
      return [view.annotations, (annotations) => setScoreView(store, { annotations })]
    case 'outOfRange':
      return [view.outOfRange, (outOfRange) => setScoreView(store, { outOfRange })]
    case 'followPlayhead':
      return [view.followPlayhead, (followPlayhead) => setScoreView(store, { followPlayhead })]
    case 'hearNotes':
      return [view.hearNotes, (hearNotes) => setScoreView(store, { hearNotes })]
    case 'hearChord':
      return [view.hearChord, (hearChord) => setScoreView(store, { hearChord })]
    case 'hearFixed':
      return [view.hearFixed, (hearFixed) => setScoreView(store, { hearFixed })]
  }
}

export function ViewPart({
  part,
  label,
  reason,
}: {
  part: SheetPart
  label?: string
  reason?: string | undefined
}) {
  const { t } = useTranslation('music')
  const [on, turn] = usePart(part)
  return (
    <Row
      as="switch"
      title={label ?? t(`view.parts.${part}`)}
      checked={on}
      disabled={reason !== undefined}
      reason={reason}
      onCheckedChange={turn}
    />
  )
}
