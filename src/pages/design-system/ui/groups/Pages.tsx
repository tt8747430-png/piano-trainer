import {
  BackButton,
  EditScreen,
  NotFound,
  NotOpen,
  PageName,
  PageSection,
  PhonePage,
  PlaceBar,
  RoundButton,
  RouteState,
  ScreenHeader,
  ToolPage,
  OpeningState,
  type Opening,
} from '@piano/ui'
import { Button } from '@piano/ui/primitives/button'
import { Plus, Search } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Live, Show, Specimen } from '../Specimen'

const OFFLINE: Opening = 'offline'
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
            tools={<RoundButton label={t('words.search')} icon={Search} variant="ghost" />}
          />
        </Show>
      </Specimen>
      <Specimen name="PlaceBar">
        <Show wide>
          <PlaceBar
            title={t('words.songs')}
            count="24"
            acts={<RoundButton label={t('words.add')} icon={Plus} variant="ghost" />}
          />
        </Show>
      </Specimen>
      <Specimen name="BackButton">
        <Show>
          <BackButton onClick={nothing} />
        </Show>
      </Specimen>
      <Specimen name="PageName">
        <Show>
          <PageName>{t('words.playlist')}</PageName>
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
      <Specimen name="RouteState">
        <Show wide>
          <RouteState mark="offline" title={t('words.offline')} line={t('words.offlineDetail')}>
            <Button>{t('words.retry')}</Button>
          </RouteState>
        </Show>
      </Specimen>
      <Specimen name="NotFound">
        <Show wide>
          <NotFound>
            <Button>{t('words.songs')}</Button>
          </NotFound>
        </Show>
      </Specimen>
      <Specimen name="NotOpen">
        <Show wide>
          <NotOpen kind="offline" line={t('words.offline')}>
            <Button>{t('words.retry')}</Button>
          </NotOpen>
        </Show>
      </Specimen>
      <Specimen name="OpeningState">
        <Live start={OFFLINE} wide>
          {(state, set) => <OpeningState state={state} onRetry={() => set('loading')} />}
        </Live>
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
