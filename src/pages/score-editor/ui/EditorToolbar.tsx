import { Download, Minus, Plus, Printer } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useFoldKeys } from '@/features/live-keyboard'
import { cn } from '@/shared/lib'
import { modifierCaps, useShortcutsPlatform } from '@/shared/lib/shortcuts'
import { KeysIcon, ToolKey, type CanvasZoom } from '@/shared/ui'
import { AccidentalKeys, DotKey, RestKey, TieKey, TupletKey, ValueKeys } from './NoteKeys'
import { PaletteFormContext, PaletteTipSide } from './palette-form'
import { ACT, EditActs, Sep } from './EditActs'

/**
 * The laptop editor's toolbar under the band (R74, EditorLaptop's TOOLBAR_L; Flat's essentials and acts,
 * FLAT_UI_SHELL_AND_MOTION §1.4): 56 high on a hairline, 24 in at its sides. Note input in one filled pill:
 * rest, whole to 16th, dot, tie, triplet │ ♮ ♯ ♭, the chosen tool white and lifted; at its end Delete │ Undo
 * Redo │ Copy Cut Paste │ − 100 % + │ Piano keys │ Export, Print. The page canvas under it hands it its zoom.
 */
export function EditorToolbar({
  zoom,
  onExport,
  onPrint,
}: {
  /** The page canvas's zoom, handed up through `CanvasZoomHost`; none in Panorama. */
  zoom: CanvasZoom | null
  onExport?: (() => void) | undefined
  onPrint: () => void
}) {
  const { t } = useTranslation(['editor', 'music', 'common', 'songs', 'player'])
  const { folded, fold } = useFoldKeys()
  const mac = useShortcutsPlatform()
  const { mod } = modifierCaps(mac)
  const keys = (...caps: string[]) => caps.join(mac ? '' : '+')
  const act = (
    label: string,
    icon: ReactNode,
    onClick: () => void,
    key?: string,
    disabled?: { when: boolean; reason: string },
  ) => (
    <ToolKey
      label={label}
      tip={key ? `${label} · ${key}` : label}
      tipSide="bottom"
      disabled={disabled?.when}
      reason={disabled?.reason}
      onClick={onClick}
      className={cn(ACT, 'text-foreground')}
    >
      {icon}
    </ToolKey>
  )
  return (
    <div
      role="toolbar"
      aria-label={t('palette.groups.notation')}
      className="flex h-14 shrink-0 items-center gap-2 px-6 shadow-[inset_0_-1px_0_var(--color-border)]"
    >
      <PaletteFormContext value="toolbar">
        <PaletteTipSide value="bottom">
          <div
            role="group"
            aria-label={t('values.label')}
            className="flex shrink-0 items-center rounded-[0.875rem] bg-muted p-0.5"
          >
            <RestKey />
            <ValueKeys values={[1, 2, 4, 8, 16]} />
            <DotKey />
            <TieKey />
            <TupletKey num={3} />
            <Sep />
            <AccidentalKeys />
          </div>
        </PaletteTipSide>
      </PaletteFormContext>
      <span className="flex-1" />
      <EditActs />
      {zoom ? (
        <>
          <Sep />
          {act(
            t('music:sheet.canvas.zoomOut'),
            <Minus aria-hidden />,
            zoom.zoomOut,
            keys(mod, '−'),
            {
              when: zoom.least,
              reason: t('reason.leastZoom'),
            },
          )}
          <button
            type="button"
            aria-label={t('music:sheet.canvas.actual')}
            title={`${t('music:sheet.canvas.actual')} · ${keys(mod, '0')}`}
            onClick={zoom.actual}
            className="h-11 min-w-14 shrink-0 cursor-pointer rounded-control px-1 text-sm font-semibold tabular-nums hover:bg-muted"
          >
            {t('music:sheet.canvas.zoom', { percent: zoom.percent })}
          </button>
          {act(t('music:sheet.canvas.zoomIn'), <Plus aria-hidden />, zoom.zoomIn, keys(mod, '+'), {
            when: zoom.most,
            reason: t('reason.mostZoom'),
          })}
        </>
      ) : null}
      <Sep />
      <ToolKey
        label={t('common:pianoKeys')}
        tip={`${t('common:pianoKeys')} · K`}
        tipSide="bottom"
        pressed={!folded}
        onClick={() => fold(!folded)}
        className={cn(ACT, 'text-foreground')}
      >
        <KeysIcon aria-hidden />
      </ToolKey>
      <Sep />
      {onExport ? act(t('songs:export.title'), <Download aria-hidden />, onExport) : null}
      {act(t('player:print'), <Printer aria-hidden />, onPrint, keys(mod, 'P'))}
    </div>
  )
}
