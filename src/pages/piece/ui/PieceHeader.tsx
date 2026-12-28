import { useLocale } from '@piano/ui/lib'
import { BackButton, ScreenHeader, type EditAction } from '@piano/ui'
import type { ReactNode } from 'react'
import { entryTitles, type Entry } from '@/entities/piece'

export function PieceHeader({
  entry,
  tools,
  settings,
  edit,
  titleOnPage = false,
}: {
  entry: Entry
  tools?: ReactNode
  settings?: ReactNode
  edit?: EditAction
  titleOnPage?: boolean
}) {
  const locale = useLocale()
  return (
    <ScreenHeader
      title={entryTitles(entry, locale).primary}
      back={<BackButton />}
      tools={tools}
      settings={settings}
      edit={edit}
      titleStyle={titleOnPage ? 'on-page' : 'large'}
    />
  )
}
