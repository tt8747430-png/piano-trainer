import { useTranslation } from 'react-i18next'
import { ReorderableList } from '@piano/ui'
import type { LibraryPage } from '../model/use-library-page'

export function SongOrder({ page }: { page: LibraryPage }) {
  const { t } = useTranslation('songs')
  return (
    <ReorderableList
      ordersOnly
      groups={[
        {
          key: 'songs',
          label: t('title'),
          title: t('sort.playlist'),
          rows: page.view.songs.map(({ id }) => ({ key: id, title: page.titleOf(id) })),
        },
      ]}
      onChange={([songs]) => {
        if (songs) page.orderSongs(songs.rows)
      }}
    />
  )
}
