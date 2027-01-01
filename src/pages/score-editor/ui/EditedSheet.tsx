import type { RefObject } from 'react'
import { useEditorActions, useScoreEditorContext } from '@/features/edit-score'
import { useEdgeScroll } from '@/shared/lib'
import { useFingerTaps } from '@/shared/lib/finger-taps'
import { EditorSheet, LassoLayer } from '@/widgets/score-view'
import { AREA_HOOK } from '@piano/ui'

export function EditedSheet({
  ref,
  covered,
  onAnchor,
}: {
  ref: RefObject<HTMLDivElement | null>
  covered: number
  onAnchor: (anchor: HTMLDivElement | null) => void
}) {
  const actions = useEditorActions()
  const { view, takes } = useScoreEditorContext()
  useEdgeScroll(ref, view.layout)
  useFingerTaps(ref, (fingers) => {
    if (takes.stage === 'idle') actions.dispatch({ type: fingers === 2 ? 'undo' : 'redo' })
  })
  if (view.layout !== 'panorama')
    return (
      <div
        ref={ref}
        {...AREA_HOOK.on('sheet')}
        className="relative -mx-gutter h-full min-h-0 overflow-clip"
      >
        <EditorSheet onAnchor={onAnchor} covered={{ bottom: covered }} />
        <LassoLayer />
      </div>
    )
  return (
    <div className="relative h-full min-h-0">
      <div
        ref={ref}
        {...AREA_HOOK.on('sheet')}
        style={{ scrollPaddingBottom: covered }}
        className="h-full min-h-0 overflow-y-auto overscroll-contain"
      >
        <EditorSheet onAnchor={onAnchor} />
        <div aria-hidden style={{ height: covered }} />
      </div>
      <LassoLayer />
    </div>
  )
}
