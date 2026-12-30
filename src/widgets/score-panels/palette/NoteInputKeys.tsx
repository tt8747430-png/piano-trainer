import { ToolSeparator } from '@piano/ui'
import { useTranslation } from 'react-i18next'
import { GridMenu } from './GridMenu'
import { ACCIDENTALS } from './key-lists'
import { DotKey } from './ChoicesKeys'
import { ValueKeys } from './NoteKeys'
import { CommandKey, CommandKeys } from './palette-keys'
import { PaletteAt } from './PaletteAt'

export function NoteInputKeys({ wraps }: { wraps: boolean }) {
  const { t } = useTranslation('editor')
  return (
    <PaletteAt form={wraps ? 'grid' : 'bar'}>
      <div
        role="group"
        aria-label={t('values.input')}
        className={wraps ? 'contents' : 'flex shrink-0 items-center p-0.5'}
      >
        <CommandKey command="score/rest-input" />
        <ValueKeys values={[1, 2, 4, 8, 16]} />
        <DotKey />
        <CommandKeys commands={['score/tie', 'score/tuplet-3']} />
        {wraps ? null : <ToolSeparator />}
        <CommandKeys commands={['score/next-voice', ...ACCIDENTALS, 'score/respell']} />
        {wraps ? null : <ToolSeparator />}
        <PaletteAt form="bar">
          <GridMenu className={wraps ? 'col-span-2' : undefined} />
        </PaletteAt>
      </div>
    </PaletteAt>
  )
}
