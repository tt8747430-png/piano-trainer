import { useRouter } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { SCORE_SCREEN } from '@/widgets/player'
import { AREA_HOOK } from '@piano/ui'
import { LAPTOP, useMediaQuery } from '@piano/ui/lib'
import { PlayerBar } from '@piano/ui/music'

export function EditorGate({ children }: { children: ReactNode }) {
  const { t } = useTranslation('editor')
  const laptop = useMediaQuery(LAPTOP)
  return (
    <div className={SCORE_SCREEN}>
      <PlayerBar label={t('tools')} form={laptop ? 'laptop' : 'phone'} />
      <main {...AREA_HOOK.on('work')} className="flex flex-col justify-center px-4 pb-15">
        {children}
      </main>
    </div>
  )
}

export function EditorLoading() {
  const { defaultPendingComponent: Shape } = useRouter().options
  return Shape ? <Shape /> : null
}
