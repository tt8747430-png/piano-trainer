import type { ReactNode } from 'react'
import { SCORE_SCREEN, ScoreBar } from '@/widgets/player'
import { AREA_HOOK, Button, useWayBack } from '@piano/ui'

export function EditorGate({ children }: { children: ReactNode }) {
  const wayOut = useWayBack({ close: true })
  return (
    <div className={SCORE_SCREEN}>
      <ScoreBar lead={<Button {...wayOut} />} actions={null} />
      <main {...AREA_HOOK.on('work')} className="flex flex-col justify-center pb-15">
        {children}
      </main>
    </div>
  )
}
