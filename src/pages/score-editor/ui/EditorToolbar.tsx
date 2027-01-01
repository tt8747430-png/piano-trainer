import { Maximize, Minimize, Printer, Upload } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useFullScreen } from '@/shared/lib'
import { modifierCaps, tipWithKeys, useShortcuts, useShortcutsPlatform } from '@piano/ui/lib'
import { Button, Toolbar, ToolSeparator } from '@piano/ui'
import { useEditorSong } from '../model/use-editor-song'
import { PanelsMenu } from './PanelsMenu'
import { EditActions } from '@/features/edit-score'
import { PLAYER_KEYS } from '@/widgets/player'

function ExportKey({ onExport }: { onExport: () => void }) {
  const { t } = useTranslation('songs')
  const { piece } = useEditorSong()
  const label = t('export.title')
  return piece ? (
    <Button tone="ghost" icon={Upload} label={label} title={label} onClick={onExport} />
  ) : null
}

export function EditorToolbar({
  onExport,
  onPrint,
}: {
  onExport: () => void
  onPrint: () => void
}) {
  const { t } = useTranslation(['editor', 'player'])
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
  return (
    <Toolbar
      label={t('editActions')}
      className="h-14 min-w-0 shrink-0 scroll-edges-x gap-2 overflow-x-auto bg-card px-6 line-b scrollbar-none"
    >
      <EditActions />
      <span className="flex-1" />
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
      <PanelsMenu />
      <ToolSeparator />
      <ExportKey onExport={onExport} />
      <Button
        tone="ghost"
        icon={Printer}
        label={t('player:print')}
        title={tipWithKeys(t('player:print'), [mod, 'P'], mac)}
        onClick={onPrint}
      />
    </Toolbar>
  )
}
