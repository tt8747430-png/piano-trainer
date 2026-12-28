import { ToolSeparator } from '@piano/ui'
import { useTranslation } from 'react-i18next'
import { cn } from '@piano/ui/lib'
import { GridMenu } from './GridMenu'
import {
  AccidentalKeys,
  DotKey,
  RespellKey,
  RestKey,
  TieKey,
  TupletKey,
  ValueKeys,
  VoiceKey,
} from './NoteKeys'
import { PaletteFormContext, PaletteTipSide } from './palette-form'

export function NoteInputKeys({ form }: { form: 'toolbar' | 'bar' }) {
  const { t } = useTranslation('editor')
  return (
    <PaletteFormContext value={form}>
      <PaletteTipSide value={form === 'toolbar' ? 'bottom' : 'top'}>
        <div
          role="group"
          aria-label={t('values.input')}
          className={cn(
            'flex shrink-0 items-center p-0.5',
            form === 'toolbar' && 'w-max rounded-card bg-muted',
          )}
        >
          <RestKey />
          <ValueKeys values={[1, 2, 4, 8, 16]} />
          <DotKey />
          <TieKey />
          <TupletKey num={3} />
          <ToolSeparator />
          <VoiceKey />
          <AccidentalKeys />
          <RespellKey />
          <ToolSeparator />
          <GridMenu />
        </div>
      </PaletteTipSide>
    </PaletteFormContext>
  )
}
