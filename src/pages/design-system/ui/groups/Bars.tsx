import {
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
import { ActionBar, Button, PlayButton, Rail, RailButton, RailPanel } from '@piano/ui'
import { Live, Show, Specimen } from '../Specimen'

const nothing = () => undefined
const OPEN: string | null = 'settings'
const BAR = { playing: false, loop: true }
const TEMPO = '96'

export function Bars() {
  const { t } = useTranslation('design')
  return (
    <>
      <Specimen name="ActionBar">
        <Live start={BAR} wide>
          {(now, set) => (
            <ActionBar label={t('words.practice')}>
              <Button
                icon={Repeat}
                pressed={now.loop}
                onClick={() => set({ ...now, loop: !now.loop })}
              >
                {t('words.loop')}
              </Button>
              <PlayButton
                label={t('words.practise')}
                playing={now.playing}
                onPlay={() => set({ ...now, playing: !now.playing })}
              />
              <Button icon={SlidersHorizontal}>{t('words.settings')}</Button>
            </ActionBar>
          )}
        </Live>
        <Live start={false} wide title={t('shows.withMenu')}>
          {(playing, set) => (
            <ActionBar label={t('words.practice')}>
              <Button icon={Repeat}>{t('words.loop')}</Button>
              <PlayButton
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
        <Show wide title={t('shows.forSelection')}>
          <ActionBar purpose="selection" label={t('words.actions')}>
            <Button icon={FolderPlus}>{t('words.add')}</Button>
            <Button icon={Download}>{t('words.download')}</Button>
            <Button tone="destructive" icon={Trash2}>
              {t('words.delete')}
            </Button>
          </ActionBar>
        </Show>
        <Show wide title={t('shows.barButtons')}>
          <ActionBar label={t('words.practice')}>
            <Button icon={<span>{TEMPO}</span>}>{t('words.tempo')}</Button>
            <Button icon={Link2} reason={t('words.tieReason')}>
              {t('words.tie')}
            </Button>
            <Button icon={BookOpen} render={<a href="#ActionBar" />}>
              {t('words.lesson')}
            </Button>
            <Button tone="primary" icon={Plus}>
              {t('words.add')}
            </Button>
          </ActionBar>
        </Show>
      </Specimen>
      <Specimen name="Rail">
        <Live start={OPEN} wide>
          {(panel, set) => (
            <div className="flex h-96 border border-border">
              <Rail
                label={t('words.practice')}
                value={panel}
                search={{
                  actions: [
                    { id: 'download', label: t('words.download'), icon: Download, run: nothing },
                  ],
                  slash: false,
                  onShortcuts: nothing,
                }}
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
    </>
  )
}
