import { useTranslation } from 'react-i18next'
import { ITEM_NAME_MAX } from '@/entities/course'
import { askName, say } from '@piano/ui'

export function useRenameItem() {
  const { t } = useTranslation('common')
  return ({
    title,
    asked,
    rename,
  }: {
    title: string
    asked: string
    rename: (name: string) => boolean
  }) =>
    askName({
      title: asked,
      label: t('item.name'),
      action: t('item.rename'),
      start: title,
      maxLength: ITEM_NAME_MAX,
      save: (name) => {
        if (!rename(name)) return t('item.nameFailed', { max: ITEM_NAME_MAX })
        say(t('item.renamed'))
        return null
      },
    })
}
