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
import { NOTES_ROUND, type NoteSpellings } from './ring-places'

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
  const places = NOTES_ROUND[spellings]
  const notes = places.map(({ spelled }) => spelled)
  const chosen =
    notes.find((each) => sameNote(each, value)) ??
    notes.find((each) => pitchClassOf(each) === pitchClassOf(value))
  const noteOf = (id: string | null) => notes.find((each) => printedNote(each) === id)
  return (
    <PickerRing
      label={label}
      fills={fills}
      sectors={places.map(({ spelled, from, to }) => ({
        id: printedNote(spelled),
        name: nameOf(spelled),
        face: nameOf(spelled),
        from,
        to,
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
