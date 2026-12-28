import { useTranslation } from 'react-i18next'
import { AddItemButton, Group, ReorderableList } from '@piano/ui'
import { written } from '../../model/code-of'
import { Live, Show, Specimen } from '../Specimen'

const ORDER = ['song', 'playlist'] as const
type Item = (typeof ORDER)[number]

export function Lists() {
  const { t } = useTranslation('design')
  return (
    <>
      <Specimen name="ReorderableList">
        <Live start={ORDER} wide>
          {(order: readonly Item[], set) => (
            <ReorderableList
              groups={[
                {
                  key: 'songs',
                  label: t('words.practice'),
                  rows: order.map((key) => ({ key, title: t(`words.${key}`) })),
                },
              ]}
              onChange={(next) =>
                set(
                  next
                    .flatMap((group) => group.rows)
                    .flatMap((key) => ORDER.filter((each) => each === key)),
                )
              }
            />
          )}
        </Live>
      </Specimen>
      <Specimen name="AddItemButton">
        <Show wide>
          <Group label={t('words.practice')}>
            <AddItemButton
              label={t('words.add')}
              title={t('words.newPlaylist')}
              createLabel={t('words.create')}
              failed={t('words.titleError')}
              onCreate={written(() => Promise.resolve(true), '() => Promise.resolve(true)')}
            />
          </Group>
        </Show>
      </Specimen>
    </>
  )
}
