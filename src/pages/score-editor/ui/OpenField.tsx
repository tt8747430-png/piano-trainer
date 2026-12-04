import { useScoreEditorContext } from '../model/editor-context'
import { ChordSymbolField } from './ChordSymbolField'
import { DynamicField } from './DynamicField'
import { FingeringField } from './FingeringField'
import { LyricsField } from './LyricsField'
import { TextField } from './WordsFields'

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
      return <TextField anchor={anchor} />
    case 'dynamic':
      return <DynamicField anchor={anchor} />
    case undefined:
      return null
  }
}
