import {
  note,
  pitchClassOf,
  printedNote,
  sameNote,
  type NoteSpeller,
  type SpelledNote,
} from '@piano/music'
import { NoteStaff } from '../short-staff'
import { PickerRing, RingName } from './PickerRing'
import { evenly, NOTES_ROUND, type NoteSpellings } from './ring-places'

export function NoteRing({
  label,
  value,
  onChange,
  spellings,
  nameOf,
  fills,
}: {
  label: string
  value: SpelledNote
  onChange: (spelled: SpelledNote) => void
  spellings: NoteSpellings
  nameOf: NoteSpeller
  fills: boolean
}) {
  const notes = NOTES_ROUND[spellings]
  const chosen =
    notes.find((each) => sameNote(each, value)) ??
    notes.find((each) => pitchClassOf(each) === pitchClassOf(value))
  const noteOf = (id: string | null) => notes.find((each) => printedNote(each) === id)
  return (
    <PickerRing
      label={label}
      fills={fills}
      sectors={notes.map((each, at) => ({
        id: printedNote(each),
        name: nameOf(each),
        face: nameOf(each),
        look: each.accidental === 0 ? 'white' : 'black',
        ...evenly(at, notes.length),
      }))}
      chosen={(id) => chosen !== undefined && printedNote(chosen) === id}
      onChoose={(id) => onChange(noteOf(id) ?? value)}
    >
      {(looked) => {
        const shown = noteOf(looked) ?? chosen ?? note('C')
        return (
          <>
            <RingName>{nameOf(shown)}</RingName>
            <NoteStaff of={shown} />
          </>
        )
      }}
    </PickerRing>
  )
}
