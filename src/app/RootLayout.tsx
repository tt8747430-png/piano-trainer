import { Outlet, useRouterState } from '@tanstack/react-router'
import { type ReactNode, useLayoutEffect, useState } from 'react'
import { ReloadOnRestore } from '@/features/files'
import { useFirstMidiSession, useTrackAchievements } from '@/features/progress'
import { ShortcutsHelp } from '@/features/shortcuts-help'
import {
  startFocusReveal,
  startFocusRing,
  dropStrayPresses,
  startKeyboardReveal,
  startKeyboardViewport,
  startWrongFieldFocus,
} from '@/shared/lib'
import { useRootSize } from '@piano/ui/lib'
import { HoverTips, sizedBy } from '@piano/ui'
import { AppUpdateProvider, createAppUpdate } from '@/shared/lib/app-update'
import { DeletionGate } from './deletion-gate/DeletionGate'
import { LearnerViewNotice } from './learner-view/LearnerViewNotice'
import { Parents } from './providers/Parents'
import { PageFollow } from './providers/PageFollow'
import { PanelMemory } from './providers/PanelMemory'
import { StorageFullNotice } from './storage-full/StorageFullNotice'
import { UpdatePrompt } from './update-prompt/UpdatePrompt'

const NOTICES = { block: '--notices', write: (px: number) => (px > 0 ? `${px + 8}px` : '0px') }

function Notices({ children }: { children: ReactNode }) {
  const [notices, setNotices] = useState<HTMLDivElement | null>(null)
  useRootSize(notices, NOTICES)
  return (
    <div
      ref={setNotices}
      data-slot="notices"
      {...sizedBy('sidebar', 'side', 'rail')}
      className="pointer-events-none toast-column toast-foot z-cover flex flex-col gap-2 print:hidden *:transition-[translate,opacity] *:duration-move *:ease-out *:starting:translate-y-4 *:starting:opacity-0"
    >
      {children}
    </div>
  )
}

export function RootLayout() {
  const [update] = useState(() => createAppUpdate())
  useTrackAchievements()
  useFirstMidiSession()
  const fullScreen = useRouterState({
    select: (state) => state.matches.some((match) => match.staticData.fullScreen === true),
  })
  useLayoutEffect(() => {
    const stopMeasuring = startKeyboardViewport()
    const stopRevealing = startKeyboardReveal()
    const stopDropping = dropStrayPresses(window)
    const stopFocusReveal = startFocusReveal()
    const stopFocusRing = startFocusRing()
    const stopWrongFieldFocus = startWrongFieldFocus()
    return () => {
      stopWrongFieldFocus()
      stopFocusRing()
      stopFocusReveal()
      stopRevealing()
      stopDropping()
      stopMeasuring()
    }
  }, [])
  return (
    <AppUpdateProvider update={update}>
      <ShortcutsHelp>
        <PanelMemory>
          <PageFollow>
            <Parents>
              <Outlet />
            </Parents>
          </PageFollow>
        </PanelMemory>
        <Notices>
          <LearnerViewNotice />
          <StorageFullNotice />
          <UpdatePrompt offer={!fullScreen} />
        </Notices>
        <ReloadOnRestore />
        <DeletionGate />
        <HoverTips />
      </ShortcutsHelp>
    </AppUpdateProvider>
  )
}
