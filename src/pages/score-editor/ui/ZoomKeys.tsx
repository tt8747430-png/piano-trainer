import { ZOOM_STOPS } from '@piano/ui/music'
import { Minus, Plus } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { ActionMenu, Button, ToolSeparator, type ButtonIcon } from '@piano/ui'
import { keysSaid, modifierCaps, tipWithKeys, useShortcutsPlatform } from '@piano/ui/lib'
import type { ZoomStore } from '../model/zoom-store'

export function ZoomKeys({ store }: { store: ZoomStore }) {
  const { t } = useTranslation(['editor', 'music'])
  const mac = useShortcutsPlatform()
  const { mod } = modifierCaps(mac)
  const zoom = store.use()
  if (!zoom) return null
  const act = (
    label: string,
    icon: ButtonIcon,
    onClick: () => void,
    key: readonly string[],
    off: { when: boolean; reason: string },
  ) => (
    <Button
      tone="ghost"
      icon={icon}
      label={label}
      title={tipWithKeys(label, key, mac)}
      reason={off.when ? off.reason : undefined}
      onClick={onClick}
    />
  )
  return (
    <>
      <ToolSeparator />
      {act(t('music:sheet.canvas.zoomOut'), Minus, zoom.zoomOut, [mod, '−'], {
        when: zoom.least,
        reason: t('reason.leastZoom'),
      })}
      <ActionMenu
        label={t('music:sheet.canvas.zoomMenu')}
        align="end"
        button={
          <Button tone="ghost" className="tabular-nums" title={t('music:sheet.canvas.zoomMenu')}>
            <span className="sr-only">{t('music:sheet.canvas.zoomMenu')} </span>
            {t('music:sheet.canvas.zoom', { percent: zoom.percent })}
          </Button>
        }
        actions={[
          ...ZOOM_STOPS.map((stop) => {
            const percent = Math.round(stop * 100)
            return {
              key: String(percent),
              label: t('music:sheet.canvas.zoom', { percent }),
              chosen: percent === zoom.percent,
              onSelect: () => zoom.to(stop),
            }
          }),
          {
            key: 'width',
            group: 'fit',
            label: t('music:sheet.canvas.fitWidth'),
            value: keysSaid([mod, '0'], mac),
            onSelect: zoom.fitWidth,
          },
          {
            key: 'page',
            group: 'fit',
            label: t('music:sheet.canvas.fitPage'),
            onSelect: zoom.fitPage,
          },
        ]}
      />
      {act(t('music:sheet.canvas.zoomIn'), Plus, zoom.zoomIn, [mod, '+'], {
        when: zoom.most,
        reason: t('reason.mostZoom'),
      })}
    </>
  )
}
