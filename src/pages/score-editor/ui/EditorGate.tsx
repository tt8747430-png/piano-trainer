import type { ReactNode } from 'react'
import { SCORE_SCREEN, ScoreBar } from '@/widgets/player'
import { AREA_HOOK, Button } from '@piano/ui'

export function EditorGate({ children }: { children: ReactNode }) {
  return (
    <div className={SCORE_SCREEN}>
      <ScoreBar lead={<Button leaves="close" />} actions={null} />
      <main {...AREA_HOOK.on('work')} className="flex flex-col justify-center pb-15">
        {children}
      </main>
    </div>
  )
}
