import { useTranslation } from 'react-i18next'
import { staffLayer } from '@/entities/piece'
import type { Tick } from '@piano/music'
import { TEXT, verseRef, type StaffId } from '@piano/music/notation'
import { xAtTick, type ScoreLayout } from '@piano/ui/score'
import { syllableBox } from '../model/field-place'
import type { SheetGestures } from '../model/sheet-gestures'
import { barNumberAt, placeXOf } from '../model/system-bars'
import type { SystemBars } from '../model/system-music'
import { AlongTargets } from './AlongTargets'
import { useLift } from './use-lift'

export function Syllables({
  layout,
  system,
  staff,
  chosen,
  onOpen,
  onMove,
  onItemMove,
}: {
  layout: ScoreLayout
  system: SystemBars
  staff: StaffId
  chosen: Tick | null
  onOpen: SheetGestures['fields']['onOpen']
  onMove: SheetGestures['onSyllableMove']
  onItemMove: SheetGestures['onItemMove']
}) {
  const { t } = useTranslation('editor')
  const lift = useLift(layout, onItemMove)
  const items = (layout.syllables ?? [])
    .filter((syllable) => syllable.staff === staff)
    .map((syllable) => ({
      key: `${syllable.verse} ${syllable.tick}`,
      from: system.start + syllable.tick,
      x: xAtTick(layout, syllable.tick),
      box: syllableBox(layout, syllable),
      name: t('printed.markAt', {
        mark: t('printed.mark.syllable'),
        bar: barNumberAt(system, system.start + syllable.tick),
      }),
      verse: syllable.verse,
    }))
  return (
    <AlongTargets
      slot="syllable-target"
      items={items}
      places={(layout.columns ?? [])
        .filter((column) => column.staff === staff)
        .map((column) => system.start + column.tick)}
      xOf={placeXOf(layout, system)}
      onMove={(item, to, joins) => onMove(item.verse, item.from, to, joins)}
      onLift={(item, by, joins) => lift({ ref: verseRef(item.verse), part: TEXT }, by, joins)}
      onTap={(item) => onOpen({ kind: 'lyrics', verse: item.verse }, item.from, staffLayer(staff))}
      chosen={(item) => item.from === chosen}
    />
  )
}
