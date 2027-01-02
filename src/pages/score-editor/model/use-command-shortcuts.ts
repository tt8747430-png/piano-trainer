import { useTranslation } from 'react-i18next'
import { type CommandId, helpShortcuts, useEditorKeys } from '@/features/edit-score'
import { useShortcuts } from '@piano/ui/lib'
import type { ZoomStore } from './zoom-store'

const ON_THE_CANVAS: ReadonlySet<CommandId> = new Set([
  'score/hand',
  'score/zoom-in',
  'score/zoom-out',
])

export function useCommandShortcuts(
  run: (id: CommandId) => void,
  canvas: { readonly zoom: ZoomStore; readonly hand: () => void },
): void {
  const { t } = useTranslation(['editor', 'music'])
  const keys = useEditorKeys()
  const zoomable = canvas.zoom.useShown()
  const runs = {
    ready: (id: CommandId) => !ON_THE_CANVAS.has(id) || zoomable,
    run: (id: CommandId) => {
      const zoom = canvas.zoom.now()
      if (id === 'score/hand') canvas.hand()
      else if (id === 'score/zoom-in') {
        if (zoom && !zoom.most) zoom.zoomIn()
      } else if (id === 'score/zoom-out') {
        if (zoom && !zoom.least) zoom.zoomOut()
      } else run(id)
    },
  }
  useShortcuts(t('shortcuts.group'), helpShortcuts(t, keys, runs))
}
