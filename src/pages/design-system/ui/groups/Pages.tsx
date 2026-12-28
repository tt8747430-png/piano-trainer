import {
  BackButton,
  EditScreen,
  PageTitle,
  PageSection,
  PhonePage,
  IconButton,
  PageFailure,
  ScreenHeader,
  SearchField,
  ToolPage,
} from '@piano/ui'
import { Button } from '@piano/ui/primitives/button'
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
            tools={<IconButton label={t('words.search')} icon={Search} variant="ghost" />}
          />
        </Show>
        <Show wide>
          <ScreenHeader
            titleStyle="large"
            title={t('words.songs')}
            count="24"
            tools={<IconButton label={t('words.add')} icon={Plus} variant="ghost" />}
          />
        </Show>
        <Show wide>
          <ScreenHeader
            title={t('words.songs')}
            search={<SearchField label={t('words.search')} value="" onChange={nothing} />}
          />
        </Show>
        <Live start={false} wide>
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
      <Specimen name="PageTitle">
        <Show>
          <PageTitle>{t('words.playlist')}</PageTitle>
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
      <Specimen name="EditScreen">
        <Live start={false} wide>
          {(editing, set) => (
            <EditScreen
              heading={t('words.playlist')}
              back={<BackButton onClick={nothing} />}
              edit={{ editing, onEdit: () => set(true), onDone: () => set(false) }}
            >
              <p>{t('words.titleNote')}</p>
            </EditScreen>
          )}
        </Live>
      </Specimen>
      <Specimen name="PageFailure">
        <Show wide>
          <PageFailure kind="missing">
            <Button>{t('words.songs')}</Button>
          </PageFailure>
        </Show>
        <Show wide>
          <PageFailure kind="failed">
            <Button>{t('words.retry')}</Button>
          </PageFailure>
        </Show>
        <Show wide>
          <PageFailure kind="offline">
            <Button>{t('words.retry')}</Button>
          </PageFailure>
        </Show>
      </Specimen>
      <Specimen name="PhonePage">
        <Live start={false}>
          {(open, set) => (
            <>
              <Button variant="outline" onClick={() => set(true)}>
                {t('words.open')}
              </Button>
              <PhonePage open={open} title={t('words.settings')} onBack={() => set(false)}>
                <p>{t('words.titleNote')}</p>
              </PhonePage>
            </>
          )}
        </Live>
      </Specimen>
    </>
  )
}
