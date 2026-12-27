import { Archive, Heart } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { AddRow, FoldSection, Group, Listbox, Row, RowGroups, ShowAll, SwipeRow } from '@piano/ui'
import { Live, Show, Specimen } from '../Specimen'

const ORDER = ['song', 'playlist'] as const
type Item = (typeof ORDER)[number]

export function Lists() {
  const { t } = useTranslation('design')
  const nothing = () => undefined
  return (
    <>
      <Specimen name="RowGroups" about={t('about.RowGroups')}>
        <Live start={ORDER} wide>
          {(order: readonly Item[], set) => (
            <RowGroups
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
      <Specimen name="SwipeRow" about={t('about.SwipeRow')}>
        <Show wide>
          <SwipeRow
            leading={[
              {
                id: 'love',
                icon: Heart,
                label: t('words.favourite'),
                paint: 'grass',
                onAction: nothing,
              },
            ]}
            trailing={[
              {
                id: 'archive',
                icon: Archive,
                label: t('words.archive'),
                paint: 'sand',
                onAction: nothing,
              },
            ]}
          >
            <Row title={t('words.song')} detail={t('words.composer')} onClick={nothing} />
          </SwipeRow>
        </Show>
      </Specimen>
      <Specimen name="Listbox" about={t('about.Listbox')}>
        <Show wide>
          <Listbox
            label={t('words.practice')}
            groups={[
              {
                options: ORDER.map((key) => ({
                  key,
                  selected: key === 'song',
                  content: t(`words.${key}`),
                  onChoose: nothing,
                })),
              },
            ]}
          />
        </Show>
      </Specimen>
      <Specimen name="AddRow" about={t('about.AddRow')}>
        <Show wide>
          <Group label={t('words.practice')}>
            <AddRow
              label={t('words.add')}
              title={t('words.newPlaylist')}
              createLabel={t('words.create')}
              failed={t('words.titleError')}
              onCreate={() => Promise.resolve(true)}
            />
          </Group>
        </Show>
      </Specimen>
      <Specimen name="FoldSection" about={t('about.FoldSection')}>
        <Live start={true} wide>
          {(open, set) => (
            <FoldSection title={t('words.notes')} open={open} onOpen={set}>
              <p className="p-4">{t('words.titleNote')}</p>
            </FoldSection>
          )}
        </Live>
      </Specimen>
      <Specimen name="ShowAll" about={t('about.ShowAll')}>
        <Show>
          <ShowAll label={t('words.show')} onClick={nothing} />
        </Show>
      </Specimen>
    </>
  )
}
