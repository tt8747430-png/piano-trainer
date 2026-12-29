import {
  BookOpen,
  Download,
  FolderPlus,
  Link2,
  Plus,
  Repeat,
  SlidersHorizontal,
  Trash2,
  Turtle,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button, PlayButton, Ribbon, TileGrid, Toolbar, ToolSeparator } from '@piano/ui'
import { MusicSign } from '@piano/ui/music'
import { Live, Show, Specimen } from '../Specimen'

const nothing = () => undefined
const BAR = { playing: false, loop: true }
const TEMPO = '96'
const LEVELS = ['easy', 'medium', 'hard', 'expert'] as const
const LENGTHS = ['2', '4', '8', '2.', '4.', '8.'] as const

export function Tools() {
  const { t } = useTranslation(['design', 'music'])
  return (
    <>
      <Specimen name="TileGrid">
        <Live start="4">
          {(chosen, set) => (
            <TileGrid label={t('words.length')} className="w-42 grid-cols-3">
              {LENGTHS.map((length) => (
                <Button
                  key={length}
                  tone="ghost"
                  icon={<MusicSign em={30} sign={{ note: length }} />}
                  label={t(`music:tempoPicker.units.${length}`)}
                  pressed={chosen === length}
                  onClick={() => set(length)}
                />
              ))}
            </TileGrid>
          )}
        </Live>
      </Specimen>
      <Specimen name="Toolbar">
        <Live start={true}>
          {(looped, set) => (
            <Toolbar label={t('words.practice')} className="gap-1">
              <Button
                tone="ghost"
                icon={Repeat}
                label={t('words.loop')}
                pressed={looped}
                onClick={() => set(!looped)}
              />
              <ToolSeparator />
              <Button
                tone="ghost"
                icon={Link2}
                label={t('words.tie')}
                reason={t('words.tieReason')}
              />
            </Toolbar>
          )}
        </Live>
        <Live start={BAR} wide title={t('shows.pageBar')}>
          {(now, set) => (
            <Toolbar at="page" label={t('words.practice')}>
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
            </Toolbar>
          )}
        </Live>
        <Live start={false} wide title={t('shows.withMenu')}>
          {(playing, set) => (
            <Toolbar at="page" label={t('words.practice')}>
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
            </Toolbar>
          )}
        </Live>
        <Show wide title={t('shows.forSelection')}>
          <Toolbar at="selection" label={t('words.actions')}>
            <Button icon={FolderPlus}>{t('words.add')}</Button>
            <Button icon={Download}>{t('words.download')}</Button>
            <Button tone="destructive-ghost" icon={Trash2}>
              {t('words.delete')}
            </Button>
          </Toolbar>
        </Show>
        <Show wide title={t('shows.barButtons')}>
          <Toolbar at="page" label={t('words.practice')}>
            <Button icon={<span>{TEMPO}</span>}>{t('words.tempo')}</Button>
            <Button icon={Link2} reason={t('words.tieReason')}>
              {t('words.tie')}
            </Button>
            <Button icon={BookOpen} render={<a href="#Toolbar" />}>
              {t('words.lesson')}
            </Button>
            <Button tone="primary" icon={Plus}>
              {t('words.add')}
            </Button>
          </Toolbar>
        </Show>
      </Specimen>
      <Specimen name="Ribbon">
        <Live start="practice" wide>
          {(tab, set) => (
            <Ribbon
              label={t('words.practice')}
              value={tab}
              onChange={set}
              tabs={[
                {
                  key: 'practice',
                  label: t('words.practice'),
                  groups: [
                    {
                      label: t('words.loop'),
                      children: (
                        <>
                          <Button icon={Repeat} pressed>
                            {t('words.loop')}
                          </Button>
                          <Button icon={Link2} disabled>
                            {t('words.tie')}
                          </Button>
                        </>
                      ),
                    },
                    {
                      label: t('words.level'),
                      actions: LEVELS.map((level, at) => ({
                        key: level,
                        label: t(`words.${level}`),
                        chosen: at === 0,
                        onSelect: nothing,
                      })),
                    },
                  ],
                },
                {
                  key: 'loop',
                  label: t('words.loop'),
                  groups: [
                    {
                      label: t('words.loop'),
                      children: <Button icon={Repeat}>{t('words.loop')}</Button>,
                    },
                  ],
                },
              ]}
            />
          )}
        </Live>
        <Show title={t('shows.folded')}>
          <div className="w-64">
            <Ribbon
              label={t('words.practice')}
              value="practice"
              onChange={nothing}
              tabs={[
                {
                  key: 'practice',
                  label: t('words.practice'),
                  groups: [
                    {
                      label: t('words.level'),
                      actions: LEVELS.map((level, at) => ({
                        key: level,
                        label: t(`words.${level}`),
                        chosen: at === 0,
                        onSelect: nothing,
                      })),
                    },
                  ],
                },
              ]}
            />
          </div>
        </Show>
      </Specimen>
    </>
  )
}
