import type { ReactNode } from 'react'
import { useUp } from '@/shared/lib'
import { SCORE_SCREEN, ScoreBar } from '@/widgets/player'
import { CloseKey } from './EditorHeader'
import { AREA_HOOK } from '@/shared/ui'

export function EditorGate({ children }: { children: ReactNode }) {
  const up = useUp()
  return (
    <div className={SCORE_SCREEN}>
      <ScoreBar lead={<CloseKey onClose={up} />} actions={null} />
      <main {...AREA_HOOK.on('work')} className="flex flex-col justify-center pb-15">
        {children}
      </main>
    </div>
  )
}
