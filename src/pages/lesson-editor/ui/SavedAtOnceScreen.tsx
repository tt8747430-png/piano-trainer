import { ScreenHeader, type EditingAction, type WayBack } from '@piano/ui'
import type { ReactNode } from 'react'

export function SavedAtOnceScreen({
  title,
  back,
  edit,
  flush,
  children,
}: {
  title: string
  back: WayBack
  edit?: EditingAction | undefined
  flush: () => void
  children: ReactNode
}) {
  return (
    <div className="flex w-full flex-col pb-8 max-lg:gap-4">
      <ScreenHeader
        title={title}
        back={back}
        titleStyle="on-page"
        edit={{
          editing: true,
          onDone: () => {
            flush()
            edit?.onDone()
          },
        }}
      />
      {children}
    </div>
  )
}
