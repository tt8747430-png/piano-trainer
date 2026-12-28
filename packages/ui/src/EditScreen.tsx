import { ScreenHeader, type EditAction } from './ScreenHeader'
import type { ReactNode } from 'react'

export function EditScreen({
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
      <ScreenHeader title={heading} back={back} titleStyle="on-page" edit={edit} />
      {children}
    </div>
  )
}
