import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { Plus } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Group, Row, Sheet } from '@piano/ui'
import { useListFormat, useMediaQuery } from '@piano/ui/lib'
import { beatsPerBar, numeralChord, parseNumerals } from '@piano/music'
import { addSection, MOST_SECTIONS, sectionChords } from '@piano/music/arrangement'
import { progressionParam, type Progression } from '@/entities/progression-library'
import { selectChordPlayer, useSettings } from '@/entities/settings'
import { boxName } from '../model/box-name'
import type { BoxPlace } from '../model/engine'
import { WIDER_THAN_PHONE } from '../model/lit-keys'
import { sheetLayout } from '../model/sheet-columns'
import { sectionDragId } from '../model/sheet-dnd'
import type { ChordTrackInHand } from '../model/use-chord-track'
import { marksLine } from './marks-line'
import { ProgressionPick } from './ProgressionPick'
import { SheetSection } from './SheetSection'
import type { ChartEdits } from './use-chart-edits'

export function ChordSheetEditor({
  hand,
  edits,
  lit,
  beat,
  variations,
  width,
  onTag,
}: {
  hand: ChordTrackInHand
  edits: ChartEdits
  lit: BoxPlace | null
  beat: number | null
  variations: number
  width: number
  onTag(section: number): void
}) {
  const { t } = useTranslation('practice')
  const list = useListFormat()
  const { names, follow } = useSettings(selectChordPlayer)
  const widerThanPhone = useMediaQuery(WIDER_THAN_PHONE)
  const { shown } = hand
  const { meter } = shown
  const { picked } = edits
  const hasRoom = shown.sections.length < MOST_SECTIONS
  const layout = useMemo(
    () =>
      sheetLayout(
        shown.sections.map((section) =>
          sectionChords(section).map(({ chord, beats }) => ({
            beats,
            name: boxName(chord, shown.key, names),
            inset: beats === 1 ? 4 : 8,
          })),
        ),
        beatsPerBar(meter),
        widerThanPhone ? 4 : 2,
        width,
      ),
    [shown.sections, shown.key, names, meter, widerThanPhone, width],
  )
  const [choosing, setChoosing] = useState(false)
  const addProgression = (progression: Progression) => {
    const numerals = parseNumerals(progressionParam(progression, shown.key.minor)) ?? []
    hand.editShown((sheet) =>
      addSection(
        sheet,
        numerals.map((numeral) => numeralChord(numeral, sheet.key, progression.size ?? 'triads')),
      ),
    )
    setChoosing(false)
  }
  const sectionIds = useMemo(
    () => Array.from({ length: shown.sections.length }, (_, i) => sectionDragId(i)),
    [shown.sections.length],
  )
  return (
    <>
      <SortableContext items={sectionIds} strategy={verticalListSortingStrategy}>
        {shown.sections.map((section, index) => (
          <SheetSection
            key={sectionIds[index]}
            section={section}
            index={index}
            musicKey={shown.key}
            meter={meter}
            names={names}
            lit={lit?.section === index ? lit.index : null}
            beat={lit?.section === index ? beat : null}
            tag={follow ? marksLine(section.marks, t, list) : null}
            onTag={onTag}
            selected={!lit && picked?.section === index ? picked.index : null}
            variations={variations}
            layout={layout}
            acts={edits.acts}
            onDuplicate={hasRoom ? edits.duplicateSection : null}
            onTranspose={edits.transposeSection}
            onChange={edits.changeSection}
            onDelete={edits.deleteSection}
          />
        ))}
      </SortableContext>
      {hasRoom ? (
        <Group>
          <Row
            icon={Plus}
            tone="link"
            title={t('chordPlayer.addSection')}
            onClick={() => hand.edit((sheet) => addSection(sheet))}
          />
          <Row
            icon={Plus}
            tone="link"
            title={t('chordPlayer.addProgression')}
            onClick={() => setChoosing(true)}
          />
        </Group>
      ) : null}
      <Sheet
        laptop="popover"
        align="start"
        width="w-80"
        height={120}
        open={choosing}
        onOpenChange={setChoosing}
        title={t('chordPlayer.addProgression')}
        size="tall"
      >
        <div className="flex flex-col gap-4">
          <ProgressionPick minor={shown.key.minor} sameModeOnly onPick={addProgression} />
        </div>
      </Sheet>
    </>
  )
}
