import { Archive, Heart } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import {
  AddItemRow,
  FoldSection,
  Group,
  Listbox,
  Row,
  ReorderableList,
  ShowAll,
  SwipeRow,
} from '@piano/ui'
import { written } from '../../model/code-of'
import { Live, Show, Specimen } from '../Specimen'

const ORDER = ['song', 'playlist'] as const
type Item = (typeof ORDER)[number]

export function Lists() {
  const { t } = useTranslation('design')
  const nothing = () => undefined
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
      <Specimen name="SwipeRow">
        <Show wide>
          <Group label={t('words.practice')}>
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
          </Group>
        </Show>
      </Specimen>
      <Specimen name="Listbox">
        <Live start="song" wide>
          {(chosen: string, set) => (
            <Listbox
              label={t('words.practice')}
              groups={[
                {
                  options: ORDER.map((key) => ({
                    key,
                    selected: key === chosen,
                    content: t(`words.${key}`),
                    onChoose: () => set(key),
                  })),
                },
              ]}
            />
          )}
        </Live>
      </Specimen>
      <Specimen name="AddItemRow">
        <Show wide>
          <Group label={t('words.practice')}>
            <AddItemRow
              label={t('words.add')}
              title={t('words.newPlaylist')}
              createLabel={t('words.create')}
              failed={t('words.titleError')}
              onCreate={written(() => Promise.resolve(true), '() => Promise.resolve(true)')}
            />
          </Group>
        </Show>
      </Specimen>
      <Specimen name="FoldSection">
        <Live start={true} wide>
          {(open, set) => (
            <FoldSection title={t('words.notes')} open={open} onOpen={set}>
              <p className="p-4">{t('words.titleNote')}</p>
            </FoldSection>
          )}
        </Live>
      </Specimen>
      <Specimen name="ShowAll">
        <Show>
          <ShowAll label={t('words.show')} onClick={nothing} />
        </Show>
      </Specimen>
    </>
  )
}
