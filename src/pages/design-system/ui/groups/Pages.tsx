import {
  BackButton,
  PageSection,
  PageFailure,
  ScreenHeader,
  SearchField,
  ToolPage,
  Button,
} from '@piano/ui'
import { Plus, Search } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Live, Show, Specimen } from '../Specimen'

const nothing = () => undefined

export function Pages() {
  const { t } = useTranslation('design')
  return (
    <>
      <Specimen name="ScreenHeader">
        <Show wide>
          <ScreenHeader
            title={t('words.playlist')}
            back={<BackButton onClick={nothing} />}
            tools={<Button label={t('words.search')} icon={Search} tone="ghost" />}
          />
        </Show>
        <Show wide title={t('shows.largeTitle')}>
          <ScreenHeader
            titleStyle="large"
            title={t('words.songs')}
            count="24"
            tools={<Button label={t('words.add')} icon={Plus} tone="ghost" />}
          />
        </Show>
        <Show wide title={t('shows.withSearch')}>
          <ScreenHeader
            title={t('words.songs')}
            search={<SearchField label={t('words.search')} value="" onChange={nothing} />}
          />
        </Show>
        <Live start={false} wide title={t('shows.editAndDone')}>
          {(editing, set) => (
            <ScreenHeader
              title={t('words.lesson')}
              edit={{ editing, onEdit: () => set(true), onDone: () => set(false) }}
            />
          )}
        </Live>
      </Specimen>
      <Specimen name="BackButton">
        <Show>
          <BackButton onClick={nothing} />
        </Show>
      </Specimen>
      <Specimen name="PageSection">
        <Show wide>
          <PageSection id="notes" title={t('words.notes')}>
            <p>{t('words.countInHelp')}</p>
          </PageSection>
        </Show>
      </Specimen>
      <Specimen name="ToolPage">
        <Live start={false} wide>
          {(playing, set) => (
            <ToolPage
              title={t('words.metronome')}
              play={{ label: t('words.start'), playing, onToggle: () => set(!playing) }}
            >
              <p>{t('words.countInHelp')}</p>
            </ToolPage>
          )}
        </Live>
      </Specimen>
      <Specimen name="PageFailure">
        <Show wide>
          <PageFailure kind="missing">
            <Button size="large">{t('words.songs')}</Button>
          </PageFailure>
        </Show>
        <Show wide title={t('shows.failedToLoad')}>
          <PageFailure kind="failed">
            <Button size="large">{t('words.retry')}</Button>
          </PageFailure>
        </Show>
        <Show wide title={t('shows.noConnection')}>
          <PageFailure kind="offline">
            <Button size="large">{t('words.retry')}</Button>
          </PageFailure>
        </Show>
      </Specimen>
    </>
  )
}
