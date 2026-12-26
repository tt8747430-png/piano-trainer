import { ChevronDown } from 'lucide-react'
import { use } from 'react'
import { useTranslation } from 'react-i18next'
import {
  GRID_STEPS,
  GRID_VALUES,
  useEditorState,
  useScoreEditorContext,
} from '@/features/edit-score'
import { cn } from '@/shared/lib'
import type { Tick } from '@/shared/lib/music'
import { modifierCaps, tipWithKeys, useShortcutsPlatform } from '@/shared/lib/shortcuts'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/shared/ui/primitives/dropdown-menu'
import { PaletteTipSide, usePaletteForm } from './palette-form'
import { useValueWord } from '@/features/edit-score'

export function GridMenu() {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const grid = useEditorState((state) => state.grid)
  const valueWord = useValueWord()
  const mac = useShortcutsPlatform()
  const form = usePaletteForm()
  const side = use(PaletteTipSide)
  const word = (step: Tick) =>
    valueWord({ value: GRID_VALUES[GRID_STEPS.findIndex((each) => each === step)] ?? 8, dots: 0 })
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        title={tipWithKeys(t('grid.title'), [modifierCaps(mac).alt, '[', ']'], mac)}
        className={cn(
          'flex h-11 shrink-0 cursor-pointer items-center gap-1 rounded-control px-2 text-sm font-semibold whitespace-nowrap focus-visible:-outline-offset-3',
          form === 'toolbar' ? 'hover:bg-card/60' : 'hover:bg-muted',
        )}
      >
        {t('grid.short', { value: word(grid) })}
        <ChevronDown aria-hidden className="size-4 text-muted-foreground" />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        side={side === 'bottom' ? 'bottom' : 'top'}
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
