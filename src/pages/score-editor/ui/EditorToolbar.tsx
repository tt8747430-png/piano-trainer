import type { CanvasZoom } from '@piano/ui/music'
import { Download, Maximize, Minimize, Minus, Plus, Printer } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useFoldKeys } from '@/features/playback'
import { cn, ZOOM_STOPS } from '@piano/ui/lib'
import { useFullScreen } from '@/shared/lib'
import {
  keysSaid,
  modifierCaps,
  tipWithKeys,
  useShortcuts,
  useShortcutsPlatform,
} from '@piano/ui/lib'
import { KeysIcon, ToolKey, Toolbar, ToolSeparator } from '@piano/ui'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from '@piano/ui/primitives/dropdown-menu'
import { NoteInputKeys } from '@/widgets/score-panels'
import { ACTION_BUTTON, EditActions } from '@/features/edit-score'

export function EditorToolbar({
  zoom,
  onExport,
  onPrint,
  notes = true,
}: {
  zoom: CanvasZoom | null
  onExport?: (() => void) | undefined
  onPrint: () => void
  notes?: boolean
}) {
  const { t } = useTranslation(['editor', 'music', 'common', 'songs', 'player'])
  const { folded, fold } = useFoldKeys()
  const mac = useShortcutsPlatform()
  const { mod, shift } = modifierCaps(mac)
  const full = useFullScreen()
  useShortcuts(t('shortcuts.view'), [
    { label: t('player:print'), combo: { code: 'KeyP', mod: true }, run: onPrint },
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
  const act = (
    label: string,
    icon: ReactNode,
    onClick: () => void,
    key?: readonly string[],
    disabled?: { when: boolean; reason: string },
  ) => (
    <ToolKey
      label={label}
      tip={key ? tipWithKeys(label, key, mac) : label}
      tipSide="bottom"
      disabled={disabled?.when}
      reason={disabled?.reason}
      onClick={onClick}
      className={cn(ACTION_BUTTON, 'text-foreground')}
    >
      {icon}
    </ToolKey>
  )
  return (
    <Toolbar
      label={t('palette.groups.notation')}
      className="flex h-14 min-w-0 shrink-0 items-center gap-2 overflow-x-auto px-6 line-b scrollbar-none"
    >
      {notes ? <NoteInputKeys form="toolbar" /> : null}
      <span className="flex-1" />
      <EditActions />
      {zoom ? (
        <>
          <ToolSeparator />
          <ZoomKeys zoom={zoom} />
        </>
      ) : null}
      {full ? (
        <ToolKey
          label={full.on ? t('exitFullScreen') : t('fullScreen')}
          tip={tipWithKeys(full.on ? t('exitFullScreen') : t('fullScreen'), [shift, mod, 'F'], mac)}
          tipSide="bottom"
          onClick={full.toggle}
          className={cn(ACTION_BUTTON, 'text-foreground')}
        >
          {full.on ? <Minimize aria-hidden /> : <Maximize aria-hidden />}
        </ToolKey>
      ) : null}
      <ToolSeparator />
      <ToolKey
        label={t('common:pianoKeys')}
        tip={t('common:pianoKeys')}
        tipSide="bottom"
        pressed={!folded}
        onClick={() => fold(!folded)}
        className={cn(ACTION_BUTTON, 'text-foreground')}
      >
        <KeysIcon aria-hidden />
      </ToolKey>
      <ToolSeparator />
      {onExport ? act(t('songs:export.title'), <Download aria-hidden />, onExport) : null}
      {act(t('player:print'), <Printer aria-hidden />, onPrint, [mod, 'P'])}
    </Toolbar>
  )
}

export function ZoomKeys({ zoom }: { zoom: CanvasZoom }) {
  const { t } = useTranslation(['editor', 'music'])
  const mac = useShortcutsPlatform()
  const { mod } = modifierCaps(mac)
  const act = (
    label: string,
    icon: ReactNode,
    onClick: () => void,
    key: readonly string[],
    disabled: { when: boolean; reason: string },
  ) => (
    <ToolKey
      label={label}
      tip={tipWithKeys(label, key, mac)}
      tipSide="top"
      disabled={disabled.when}
      reason={disabled.reason}
      onClick={onClick}
      className={cn(ACTION_BUTTON, 'text-foreground')}
    >
      {icon}
    </ToolKey>
  )
  return (
    <>
      {act(t('music:sheet.canvas.zoomOut'), <Minus aria-hidden />, zoom.zoomOut, [mod, '−'], {
        when: zoom.least,
        reason: t('reason.leastZoom'),
      })}
      <DropdownMenu>
        <DropdownMenuTrigger
          title={t('music:sheet.canvas.zoomMenu')}
          className="relative h-11 min-w-14 shrink-0 cursor-pointer rounded-control px-1 text-sm font-semibold tabular-nums hover:bg-muted"
        >
          <span className="sr-only">{t('music:sheet.canvas.zoomMenu')} </span>
          {t('music:sheet.canvas.zoom', { percent: zoom.percent })}
        </DropdownMenuTrigger>
        <DropdownMenuContent side="top" align="end" className="w-50">
          <DropdownMenuRadioGroup
            value={String(zoom.percent)}
            onValueChange={(next: string) => zoom.to(Number(next) / 100)}
          >
            {ZOOM_STOPS.map((stop) => (
              <DropdownMenuRadioItem key={stop} value={String(Math.round(stop * 100))}>
                {t('music:sheet.canvas.zoom', { percent: Math.round(stop * 100) })}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={zoom.fitWidth}>
            {t('music:sheet.canvas.fitWidth')}
            <DropdownMenuShortcut>{keysSaid([mod, '0'], mac)}</DropdownMenuShortcut>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={zoom.fitPage}>
            {t('music:sheet.canvas.fitPage')}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      {act(t('music:sheet.canvas.zoomIn'), <Plus aria-hidden />, zoom.zoomIn, [mod, '+'], {
        when: zoom.most,
        reason: t('reason.mostZoom'),
      })}
    </>
  )
}
