import { Download, Maximize, Minimize, Printer } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useFullScreen } from '@/shared/lib'
import { modifierCaps, tipWithKeys, useShortcuts, useShortcutsPlatform } from '@piano/ui/lib'
import { Button, Toolbar, ToolSeparator, type ButtonIcon } from '@piano/ui'
import { PanelsMenu } from './PanelsMenu'
import { EditActions } from '@/features/edit-score'
import { PLAYER_KEYS } from '@/widgets/player'

export function EditorToolbar({
  onExport,
  onPrint,
}: {
  onExport?: (() => void) | undefined
  onPrint: () => void
}) {
  const { t } = useTranslation(['editor', 'songs', 'player'])
  const mac = useShortcutsPlatform()
  const { mod, shift } = modifierCaps(mac)
  const full = useFullScreen()
  useShortcuts(t('shortcuts.view'), [
    { label: t('player:print'), combo: PLAYER_KEYS.print, run: onPrint },
    ...(full
      ? [
          {
            label: t('fullScreen'),
            combo: { code: 'KeyF', mod: true, shift: true },
            run: full.toggle,
          },
        ]
      : []),
  ])
  const act = (label: string, icon: ButtonIcon, onClick: () => void, key?: readonly string[]) => (
    <Button
      tone="ghost"
      icon={icon}
      label={label}
      title={key ? tipWithKeys(label, key, mac) : label}
      onClick={onClick}
    />
  )
  return (
    <Toolbar
      label={t('editActions')}
      className="h-14 min-w-0 shrink-0 scroll-edges-x [--edges-ground:var(--background)] gap-2 overflow-x-auto px-6 line-b scrollbar-none"
    >
      <span className="flex-1" />
      <EditActions />
      {full ? (
        <Button
          tone="ghost"
          icon={full.on ? Minimize : Maximize}
          label={full.on ? t('exitFullScreen') : t('fullScreen')}
          title={tipWithKeys(
            full.on ? t('exitFullScreen') : t('fullScreen'),
            [shift, mod, 'F'],
            mac,
          )}
          onClick={full.toggle}
        />
      ) : null}
      <ToolSeparator />
      <PanelsMenu />
      <ToolSeparator />
      {onExport ? act(t('songs:export.title'), Download, onExport) : null}
      {act(t('player:print'), Printer, onPrint, [mod, 'P'])}
    </Toolbar>
  )
}
