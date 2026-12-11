import type { ReactNode } from 'react'
import { useUp } from '@/shared/lib'
import { SCORE_SCREEN, ScoreBar } from '@/widgets/practice-player'
import { CloseKey } from './EditorHeader'

export function EditorGate({ children }: { children: ReactNode }) {
  const up = useUp()
  return (
    <div className={SCORE_SCREEN}>
      <ScoreBar lead={<CloseKey onClose={up} />} actions={null} />
      <main data-area="work" className="flex flex-col justify-center pb-15">
        {children}
      </main>
    </div>
  )
}
