import { useScoreEditorContext } from '@/features/edit-score'
import { ChordSymbolField } from './ChordSymbolField'
import { FingeringField } from './FingeringField'
import { LyricsField } from './LyricsField'
import {
  BarsField,
  ClefField,
  RepeatsField,
  TechniquesField,
  HoldsField,
  OrnamentsField,
  IntervalField,
  MoveByField,
  KeyField,
  LineWordsField,
  SectionWordsField,
  TempoField,
  TimeField,
  TupletField,
} from './TypedFields'
import { DynamicField, FiguresField, Field } from './WordsFields'

export function OpenField({ anchor }: { anchor: HTMLElement | null }) {
  const { view } = useScoreEditorContext()
  const { field } = view
  switch (field?.kind) {
    case 'chord':
      return <ChordSymbolField anchor={anchor} />
    case 'lyrics':
      return <LyricsField anchor={anchor} verse={field.verse} />
    case 'fingering':
      return <FingeringField anchor={anchor} />
    case 'text':
      return <Field anchor={anchor} />
    case 'figures':
      return <FiguresField anchor={anchor} until={field.until} />
    case 'dynamic':
      return <DynamicField anchor={anchor} />
    case 'tempo':
      return <TempoField anchor={anchor} />
    case 'key':
      return <KeyField anchor={anchor} />
    case 'time':
      return <TimeField anchor={anchor} />
    case 'section':
      return <SectionWordsField anchor={anchor} />
    case 'techniques':
      return <TechniquesField anchor={anchor} />
    case 'lineWords':
      return <LineWordsField anchor={anchor} />
    case 'tuplet':
      return <TupletField anchor={anchor} />
    case 'ornaments':
      return <OrnamentsField anchor={anchor} />
    case 'repeats':
      return <RepeatsField anchor={anchor} />
    case 'clef':
      return <ClefField anchor={anchor} />
    case 'holds':
      return <HoldsField anchor={anchor} />
    case 'bars':
      return <BarsField anchor={anchor} />
    case 'moveBy':
      return <MoveByField anchor={anchor} />
    case 'interval':
      return <IntervalField anchor={anchor} />
    case undefined:
      return null
  }
}
