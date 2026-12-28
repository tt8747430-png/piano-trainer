import {
  Archive,
  BookOpen,
  Download,
  FolderPlus,
  History,
  Link2,
  Plus,
  Repeat,
  SlidersHorizontal,
  Trash2,
  Turtle,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import {
  ActionBar,
  ActionBarButton,
  ActionBarPlay,
  PhoneMenuPanel,
  PhoneMenuRule,
  Rail,
  RailActions,
  RailButton,
  RailPanel,
  Row,
} from '@piano/ui'
import { Button } from '@piano/ui/primitives/button'
import { Live, Show, Specimen } from '../Specimen'

const nothing = () => undefined
const OPEN: string | null = 'settings'
const STILL = false
const TEMPO = '96'

export function Bars() {
  const { t } = useTranslation('design')
  return (
    <>
      <Specimen name="Rail">
        <Live start={OPEN} wide>
          {(panel, set) => (
            <div className="flex h-72 border border-hairline">
              <Rail
                label={t('words.practice')}
                value={panel}
                panel={
                  panel ? (
                    <RailPanel title={t('words.settings')} onFold={() => set(null)}>
                      <p>{t('words.titleNote')}</p>
                    </RailPanel>
                  ) : null
                }
              >
                <RailButton
                  value="settings"
                  label={t('words.settings')}
                  icon={SlidersHorizontal}
                  onClick={() => set(panel === 'settings' ? null : 'settings')}
                />
                <RailButton
                  value="history"
                  label={t('words.notes')}
                  icon={History}
                  onClick={() => set(panel === 'history' ? null : 'history')}
                />
              </Rail>
            </div>
          )}
        </Live>
      </Specimen>
      <Specimen name="RailActions">
        <Show>
          <RailActions
            actions={[{ id: 'download', label: t('words.download'), icon: Download, run: nothing }]}
            slash={false}
            onShortcuts={nothing}
          />
        </Show>
      </Specimen>
      <Specimen name="ActionBar">
        <Live start={STILL} wide>
          {(playing, set) => (
            <ActionBar label={t('words.practice')}>
              <ActionBarButton label={t('words.loop')} icon={Repeat} />
              <ActionBarPlay
                label={t('words.practise')}
                playing={playing}
                onPlay={() => set(!playing)}
              />
              <ActionBarButton label={t('words.settings')} icon={SlidersHorizontal} />
            </ActionBar>
          )}
        </Live>
        <Show wide>
          <ActionBar purpose="selection" label={t('words.actions')}>
            <ActionBarButton label={t('words.add')} icon={FolderPlus} />
            <ActionBarButton label={t('words.download')} icon={Download} />
            <ActionBarButton label={t('words.delete')} icon={Trash2} destructive />
          </ActionBar>
        </Show>
      </Specimen>
      <Specimen name="ActionBarButton">
        <Live start={STILL} wide>
          {(looping, set) => (
            <ActionBar label={t('words.practice')}>
              <ActionBarButton
                label={t('words.loop')}
                icon={Repeat}
                pressed={looping}
                onClick={() => set(!looping)}
              />
            </ActionBar>
          )}
        </Live>
        <Show wide>
          <ActionBar label={t('words.practice')}>
            <ActionBarButton label={t('words.tempo')} picture={TEMPO} />
            <ActionBarButton
              label={t('words.tie')}
              icon={Link2}
              disabled
              reason={t('words.tieReason')}
            />
            <ActionBarButton label={t('words.delete')} icon={Trash2} destructive />
          </ActionBar>
        </Show>
        <Show wide>
          <ActionBar label={t('words.actions')}>
            <ActionBarButton emphasis="main" label={t('words.add')} icon={Plus} />
          </ActionBar>
        </Show>
        <Show wide>
          <ActionBar label={t('words.lesson')}>
            <ActionBarButton
              label={t('words.lesson')}
              icon={BookOpen}
              render={<a href="#ActionBarButton" />}
            />
          </ActionBar>
        </Show>
      </Specimen>
      <Specimen name="ActionBarPlay">
        <Live start={STILL} wide>
          {(playing, set) => (
            <ActionBar label={t('words.practice')}>
              <ActionBarPlay
                label={t('words.practise')}
                playing={playing}
                onPlay={() => set(!playing)}
              />
            </ActionBar>
          )}
        </Live>
        <Live start={STILL} wide>
          {(playing, set) => (
            <ActionBar label={t('words.practice')}>
              <ActionBarPlay
                label={t('words.practise')}
                playing={playing}
                onPlay={() => set(!playing)}
                menu={{
                  label: t('words.actions'),
                  actions: [
                    { key: 'slow', label: t('words.slower'), icon: Turtle, onSelect: nothing },
                  ],
                }}
              />
            </ActionBar>
          )}
        </Live>
        <Show wide>
          <ActionBar label={t('words.practice')}>
            <ActionBarPlay label={t('words.practise')} render={<a href="#ActionBarPlay" />} />
          </ActionBar>
        </Show>
      </Specimen>
      <Specimen name="PhoneMenuPanel">
        <Live start={false}>
          {(open, set) => (
            <PhoneMenuPanel
              open={open}
              onOpenChange={set}
              title={t('words.song')}
              trigger={<Button variant="outline">{t('words.actions')}</Button>}
            >
              <Row
                opens
                icon={SlidersHorizontal}
                title={t('words.tempo')}
                value="96"
                onClick={nothing}
              />
              <Row opens icon={Download} title={t('words.download')} onClick={nothing} />
              <PhoneMenuRule />
              <Row
                icon={Archive}
                title={t('words.archive')}

                onClick={nothing}
              />
            </PhoneMenuPanel>
          )}
        </Live>
      </Specimen>
    </>
  )
}
