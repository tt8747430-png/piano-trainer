import { PanelLeft } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Chevron } from '@piano/ui'
import { keysSaid, modifierCaps, useShortcuts, useShortcutsPlatform } from '@piano/ui/lib'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from '@piano/ui/primitives/dropdown-menu'
import { EDITOR_PANELS, useEditorPanels } from '../model/use-editor-panels'

export function PanelsMenu() {
  const { t } = useTranslation(['editor', 'common', 'player'])
  const { isShown, show, none, toggleAll } = useEditorPanels()
  const mac = useShortcutsPlatform()
  const { mod, shift } = modifierCaps(mac)
  const allLabel = t(none ? 'panels.showAll' : 'panels.hideAll')
  useShortcuts(t('player:shortcuts.panels'), [
    { label: allLabel, combo: { code: 'Backslash', mod: true, shift: true }, run: toggleAll },
  ])
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        title={t('panels.tip')}
        className="flex h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-control px-2.5 text-sm font-semibold whitespace-nowrap hover:bg-muted focus-visible:-outline-offset-3"
      >
        <PanelLeft aria-hidden className="size-5" />
        {t('common:panels')}
        <Chevron opens="down" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-max min-w-64 whitespace-nowrap">
        {EDITOR_PANELS.map((id) => (
          <DropdownMenuCheckboxItem
            key={id}
            checked={isShown(id)}
            closeOnClick={false}
            onCheckedChange={(on: boolean) => show([id], on)}
            className="min-h-11"
          >
            {t(`panels.${id}`)}
          </DropdownMenuCheckboxItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={toggleAll} className="min-h-11">
          {allLabel}
          <DropdownMenuShortcut>{keysSaid([shift, mod, '\\'], mac)}</DropdownMenuShortcut>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
