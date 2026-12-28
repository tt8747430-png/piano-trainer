import { ChevronDown, Grid2x2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import {
  GRID_STEPS,
  GRID_VALUES,
  useEditorState,
  useScoreEditorContext,
  VALUE_GLYPHS,
} from '@/features/edit-score'
import { cn } from '@piano/ui/lib'
import type { Tick } from '@piano/music'
import { modifierCaps, tipWithKeys, useShortcutsPlatform } from '@piano/ui/lib'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@piano/ui/primitives/dropdown-menu'
import { usePaletteForm } from './palette-form'
import { useValueWord } from '@/features/edit-score'

export function GridMenu() {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const grid = useEditorState((state) => state.grid)
  const valueWord = useValueWord()
  const mac = useShortcutsPlatform()
  const form = usePaletteForm()
  const valueOf = (step: Tick) => GRID_VALUES[GRID_STEPS.findIndex((each) => each === step)] ?? 8
  const word = (step: Tick) => valueWord({ value: valueOf(step), dots: 0 })
  const said = t('grid.short', { value: word(grid) })
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        title={tipWithKeys(t('grid.title'), [modifierCaps(mac).alt, '[', ']'], mac)}
        className={cn(
          'flex h-11 shrink-0 cursor-pointer items-center gap-1 rounded-control px-2 text-sm font-semibold whitespace-nowrap focus-visible:-outline-offset-3',
          form === 'toolbar' ? 'hover:bg-card/60' : 'hover:bg-muted',
        )}
      >
        {form === 'bar' ? (
          <>
            <Grid2x2 aria-hidden className="size-5" />
            <span aria-hidden className="font-sans text-2xl leading-none font-normal">
              {VALUE_GLYPHS[valueOf(grid)]}
            </span>
            <span className="sr-only">{said}</span>
          </>
        ) : (
          said
        )}
        <ChevronDown aria-hidden className="size-4 text-muted-foreground" />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        side={form === 'toolbar' ? 'bottom' : 'top'}
        align="start"
        className="w-max min-w-56 whitespace-nowrap"
      >
        <DropdownMenuRadioGroup
          value={String(grid)}
          onValueChange={(next: string) =>
            actions.dispatch({ type: 'setGrid', grid: Number(next) })
          }
        >
          {GRID_STEPS.map((step) => (
            <DropdownMenuRadioItem key={step} value={String(step)}>
              <span className="block first-letter:uppercase">{word(step)}</span>
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
