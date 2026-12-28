import type { Layer } from '@/entities/piece'
import type { MarkRef, SheetField } from '@/features/edit-score'
import type { Midi, Tick } from '@piano/music'

interface ChosenSpan {
  readonly from: Tick
  readonly to: Tick
  readonly staves?: readonly Layer[]
}

export interface Chosen {
  readonly layer: Layer
  readonly caret: Tick | null
  readonly chordNote: Midi | null
  readonly grace: boolean
  readonly field: SheetField | null
  readonly selection: ChosenSpan | null
  readonly marks: readonly MarkRef[]
}

export const NOT_AT_CARET: Pick<Chosen, 'caret' | 'chordNote' | 'grace' | 'field'> = {
  caret: null,
  chordNote: null,
  grace: false,
  field: null,
}
