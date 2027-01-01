import { useMemo } from 'react'
import { formatShown, type LayoutFormat } from '@/entities/piece'
import { useEditorState } from './editor-context'

export function useOpenFormatShown(): LayoutFormat | undefined {
  const layouts = useEditorState((state) => state.draft.layouts)
  const layoutRef = useEditorState((state) => state.layoutRef)
  return useMemo(() => formatShown(layouts, layoutRef), [layouts, layoutRef])
}
