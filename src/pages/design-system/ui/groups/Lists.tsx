import { useTranslation } from 'react-i18next'
import { AddItemButton, Group, ReorderableList, type RowOrder } from '@piano/ui'
import { written } from '../../model/code-of'
import { Live, Show, Specimen } from '../Specimen'

const ORDER = ['song', 'playlist'] as const
type Item = (typeof ORDER)[number]
const TOPICS = ['keys', 'chords'] as const
const LESSONS = ['lessonOne', 'lessonTwo', 'lessonThree'] as const
const CHAPTERS: RowOrder = [
  { key: 'keys', rows: ['lessonOne', 'lessonTwo'] },
  { key: 'chords', rows: ['lessonThree'] },
]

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
        <Live start={CHAPTERS} wide title={t('shows.inGroups')}>
          {(order: RowOrder, set) => (
            <ReorderableList
              groups={order.flatMap(({ key, rows }) =>
                TOPICS.filter((each) => each === key).map((topic) => ({
                  key,
                  title: t(`words.${topic}`),
                  label: t(`words.${topic}`),
                  rows: rows.flatMap((row) =>
                    LESSONS.filter((each) => each === row).map((lesson) => ({
                      key: row,
                      title: t(`words.${lesson}`),
                    })),
                  ),
                })),
              )}
              onChange={set}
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
        <Show title={t('shows.ownPlace')}>
          <AddItemButton
            look="button"
            label={t('words.add')}
            title={t('words.newPlaylist')}
            createLabel={t('words.create')}
            failed={t('words.titleError')}
            onCreate={written(() => Promise.resolve(true), '() => Promise.resolve(true)')}
          />
        </Show>
      </Specimen>
    </>
  )
}
