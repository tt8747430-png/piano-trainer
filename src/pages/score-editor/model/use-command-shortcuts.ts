import { useTranslation } from 'react-i18next'
import type { CommandId } from '@/features/edit-score'
import { useShortcuts } from '@/shared/lib/shortcuts'
import type { CanvasZoom } from '@/shared/ui'
import { helpShortcuts } from './command-shortcuts'
import { useEditorKeys } from './use-editor-keys'

const ON_THE_CANVAS: ReadonlySet<CommandId> = new Set([
  'score/hand',
  'score/zoom-in',
  'score/zoom-out',
])

export function useCommandShortcuts(
  run: (id: CommandId) => void,
  canvas: { readonly zoom: CanvasZoom | null; readonly hand: () => void },
): void {
  const { t } = useTranslation(['editor', 'music'])
  const keys = useEditorKeys()
  const { zoom } = canvas
  const runs = {
    ready: (id: CommandId) => !ON_THE_CANVAS.has(id) || zoom !== null,
    run: (id: CommandId) => {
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
