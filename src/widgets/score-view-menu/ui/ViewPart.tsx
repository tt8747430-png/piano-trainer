import { useTranslation } from 'react-i18next'
import {
  selectPractice,
  selectScoreView,
  useSettings,
  useSettingsStoreApi,
} from '@/entities/settings'
import { setPracticeToggle, setScoreView } from '@/features/set-preference'
import type { SheetPart } from '../model/score-parts'
import { PartRow } from './PartRows'

/** Whether a part is shown, and how it is turned on or off: each saved for every piece. */
function usePart(part: SheetPart): readonly [boolean, (on: boolean) => void] {
  const store = useSettingsStoreApi()
  const view = useSettings(selectScoreView)
  const practice = useSettings(selectPractice)
  switch (part) {
    case 'chordNames':
      return [view.chordNames, (chordNames) => setScoreView(store, { chordNames })]
    case 'lyrics':
      return [view.lyrics, (lyrics) => setScoreView(store, { lyrics })]
    case 'positions':
      return [practice.positions, (on) => setPracticeToggle(store, 'positions', on)]
    case 'fingers':
      return [practice.fingerNumbers, (on) => setPracticeToggle(store, 'fingerNumbers', on)]
    case 'noteNames':
      return [practice.namedNotes, (on) => setPracticeToggle(store, 'namedNotes', on)]
    case 'annotations':
      return [view.annotations, (annotations) => setScoreView(store, { annotations })]
  }
}

/**
 * What the music shows, turned on or off in the View (ADR 0114, 0108, 0115): one of the sheet
 * music's parts as a switch row, saved for every piece; Diagrams shows the words too, named by its own
 * `label` (its Lyrics line). Greyed where the music has nothing for it to show, the `reason` its
 * tooltip (ADR 0108).
 */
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
    <PartRow label={label ?? t(`view.parts.${part}`)} on={on} reason={reason} onChange={turn} />
  )
}
