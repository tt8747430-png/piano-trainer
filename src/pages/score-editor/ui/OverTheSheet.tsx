import type { Ref } from 'react'
import { useScoreEditorContext } from '@/features/edit-score'
import {
  GoToBar,
  MapPitchesDialog,
  RecordingBar,
  TransformScaleDialog,
} from '@/widgets/score-panels'
import { UnsavedNotice } from './UnsavedNotice'

export function OverTheSheet({ foot }: { foot: Ref<HTMLDivElement> }) {
  const { view, takes } = useScoreEditorContext()
  const close = () => view.setDialog(null)
  return (
    <div className="pointer-events-none absolute inset-0 z-bar">
      <GoToBar />
      {view.dialog === 'transformScale' ? <TransformScaleDialog onClose={close} /> : null}
      {view.dialog === 'mapPitches' ? <MapPitchesDialog onClose={close} /> : null}
      <div className="absolute inset-x-0 top-2 flex justify-center px-2">
        <div className="pointer-events-auto w-full max-w-md">
          <UnsavedNotice />
        </div>
      </div>
      <div ref={foot} className="absolute inset-x-0 bottom-0 flex justify-center px-1">
        {takes.stage === 'idle' ? null : (
          <div className="pointer-events-auto w-full min-w-0 pb-2 landscape-phone:pb-1">
            <RecordingBar />
          </div>
        )}
      </div>
    </div>
  )
}
