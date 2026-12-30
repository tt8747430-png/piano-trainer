import { Grid2x2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import {
  GRID_STEPS,
  GRID_VALUES,
  useEditorState,
  useScoreEditorContext,
  useValueWord,
  VALUE_GLYPHS,
} from '@/features/edit-score'
import type { Tick } from '@piano/music'
import { modifierCaps, tipWithKeys, useLocale, useShortcutsPlatform } from '@piano/ui/lib'
import { ActionMenu, Button, Chevron } from '@piano/ui'
import { usePalettePlace } from './palette-place'

export function GridMenu({ className }: { className?: string | undefined }) {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const grid = useEditorState((state) => state.grid)
  const valueWord = useValueWord()
  const locale = useLocale()
  const mac = useShortcutsPlatform()
  const bar = usePalettePlace().form === 'bar'
  const valueOf = (step: Tick) => GRID_VALUES[GRID_STEPS.findIndex((each) => each === step)] ?? 8
  const word = (step: Tick) => valueWord({ value: valueOf(step), dots: 0 })
  const said = t('grid.short', { value: word(grid) })
  return (
    <ActionMenu
      label={t('grid.title')}
      button={
        <Button
          tone="ghost"
          className={className}
          title={tipWithKeys(t('grid.title'), [modifierCaps(mac).alt, '[', ']'], mac)}
          {...(bar ? { icon: Grid2x2 } : {})}
        >
          {bar ? (
            <>
              <span aria-hidden className="font-sans text-2xl leading-none font-normal">
                {VALUE_GLYPHS[valueOf(grid)]}
              </span>
              <span className="sr-only">{said}</span>
            </>
          ) : (
            said
          )}
          <Chevron opens="down" />
        </Button>
      }
      actions={GRID_STEPS.map((step) => ({
        key: String(step),
        label: word(step).replace(/^./u, (first) => first.toLocaleUpperCase(locale)),
        chosen: step === grid,
        onSelect: () => actions.dispatch({ type: 'setGrid', grid: step }),
      }))}
    />
  )
}
