import { ScreenHeader, type EditAction } from '@piano/ui'
import type { ReactNode } from 'react'

export function LocalScreen({
  heading,
  back,
  edit,
  children,
}: {
  heading: string
  back: ReactNode
  edit: EditAction
  children: ReactNode
}) {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-4 pb-8">
      <ScreenHeader title={heading} back={back} titleOnPage edit={edit} />
      {children}
    </div>
  )
}
