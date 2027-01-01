import type { Layer, NoteLayer } from '@/entities/piece'
import type { MarkRef, SheetField } from '@/features/edit-score'
import type { Midi, NoteVoice, Tick } from '@piano/music'
import type { HeldNote } from '@piano/ui/score'

interface ChosenSpan {
  readonly from: Tick
  readonly to: Tick
  readonly staves?: readonly Layer[]
}

export interface Chosen {
  readonly layer: Layer
  readonly voice: NoteVoice
  readonly caret: Tick | null
  readonly caretStaves: readonly NoteLayer[]
  readonly chordNote: Midi | null
  readonly grace: boolean
  readonly held: readonly HeldNote[]
  readonly field: SheetField | null
  readonly selection: ChosenSpan | null
  readonly marks: readonly MarkRef[]
}

export const NOT_AT_CARET: Pick<
  Chosen,
  'caret' | 'caretStaves' | 'chordNote' | 'grace' | 'held' | 'field'
> = {
  caret: null,
  caretStaves: [],
  chordNote: null,
  grace: false,
  held: [],
  field: null,
}
