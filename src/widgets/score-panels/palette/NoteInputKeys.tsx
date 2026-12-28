import { ToolSeparator } from '@piano/ui'
import { useTranslation } from 'react-i18next'
import { cn } from '@piano/ui/lib'
import { GridMenu } from './GridMenu'
import { ACCIDENTALS } from './key-lists'
import { DotKey } from './CornerKeys'
import { ValueKeys } from './NoteKeys'
import { CommandKey, CommandKeys } from './palette-keys'
import { PaletteAt } from './PaletteAt'

export function NoteInputKeys({ form }: { form: 'toolbar' | 'bar' }) {
  const { t } = useTranslation('editor')
  return (
    <PaletteAt form={form}>
      <div
        role="group"
        aria-label={t('values.input')}
        className={cn(
          'flex shrink-0 items-center p-0.5',
          form === 'toolbar' && 'w-max rounded-card bg-muted',
        )}
      >
        <CommandKey command="score/rest-input" />
        <ValueKeys values={[1, 2, 4, 8, 16]} />
        <DotKey />
        <CommandKeys commands={['score/tie', 'score/tuplet-3']} />
        <ToolSeparator />
        <CommandKeys commands={['score/next-voice', ...ACCIDENTALS, 'score/respell']} />
        <ToolSeparator />
        <GridMenu />
      </div>
    </PaletteAt>
  )
}
