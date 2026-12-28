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
import { Button, PlayButton, Ribbon, TileGrid, Toolbar, ToolButton, ToolSeparator } from '@piano/ui'
import { Live, Show, Specimen } from '../Specimen'

const nothing = () => undefined
const BAR = { playing: false, loop: true }
const TEMPO = '96'
const LEVELS = ['easy', 'medium', 'hard', 'expert'] as const
const NOTE_SIGNS = ['♩', '♪', '♫', '♬', '♭', '♮', '♯'] as const

export function Tools() {
  const { t } = useTranslation('design')
  return (
    <>
      <Specimen name="TileGrid">
        <Live start={0}>
          {(chosen, set) => (
            <TileGrid label={t('words.length')} className="w-56 grid-cols-4">
              {NOTE_SIGNS.map((sign, index) => (
                <Button
                  key={sign}
                  tone="ghost"
                  pressed={chosen === index}
                  onClick={() => set(index)}
                >
                  {sign}
                </Button>
              ))}
            </TileGrid>
          )}
        </Live>
      </Specimen>
      <Specimen name="Toolbar">
        <Live start={true}>
          {(looped, set) => (
            <Toolbar label={t('words.practice')} className="flex items-center gap-1">
              <ToolButton label={t('words.loop')} pressed={looped} onClick={() => set(!looped)}>
                <Repeat aria-hidden className="size-5" />
              </ToolButton>
              <ToolSeparator />
              <ToolButton label={t('words.tie')} disabled reason={t('words.tieReason')}>
                <Link2 aria-hidden className="size-5" />
              </ToolButton>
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
                        checked: at === 0,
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
      </Specimen>
      <Specimen name="ToolButton">
        <Live start={false}>
          {(pressed, set) => (
            <ToolButton label={t('words.loop')} pressed={pressed} onClick={() => set(!pressed)}>
              <Repeat aria-hidden />
            </ToolButton>
          )}
        </Live>
        <Show title={t('shows.disabled')}>
          <ToolButton label={t('words.tie')} disabled reason={t('words.tieReason')}>
            <Link2 aria-hidden />
          </ToolButton>
        </Show>
        <Live start={true} title={t('shows.withWords')}>
          {(pressed, set) => (
            <ToolButton
              size="words"
              label={t('words.loop')}
              pressed={pressed}
              onClick={() => set(!pressed)}
            >
              <Repeat aria-hidden />
              {t('words.loop')}
            </ToolButton>
          )}
        </Live>
        <Live start={true} title={t('shows.inPalette')}>
          {(pressed, set) => (
            <ToolButton
              size="palette"
              wording="name"
              className="gap-2 px-3"
              label={t('words.loop')}
              pressed={pressed}
              onClick={() => set(!pressed)}
            >
              <Repeat aria-hidden />
            </ToolButton>
          )}
        </Live>
        <Show title={t('shows.withReason')}>
          <ToolButton
            size="palette"
            wording="reason"
            className="gap-2 px-3"
            label={t('words.tie')}
            disabled
            reason={t('words.tieReason')}
          >
            <Link2 aria-hidden />
          </ToolButton>
        </Show>
      </Specimen>
    </>
  )
}
