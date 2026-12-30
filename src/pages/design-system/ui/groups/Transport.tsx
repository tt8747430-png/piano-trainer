import { Button } from '@piano/ui'
import { CountInBeat, PlayerBar } from '@piano/ui/music'
import { Clock, Copy, Menu, Pencil, Volume2 } from 'lucide-react'
import type { ComponentProps } from 'react'
import { useTranslation } from 'react-i18next'
import { SongPlayerBar } from '@/widgets/player'
import { Live, Show, Specimen } from '../Specimen'

const TIME = '14:32'
const STOPPED = { playing: false, metronome: false, loop: false }

const BAND: {
  playing: boolean
  speed: number
  click: boolean
  loop: boolean
  keys: boolean
  popped: ComponentProps<typeof SongPlayerBar>['popped']
} = { playing: false, speed: 1, click: false, loop: false, keys: false, popped: null }

export function Transport() {
  const { t } = useTranslation('design')
  return (
    <>
      <Specimen name="PlayerBar">
        <Live start={{ ...STOPPED, options: false }} wide title={t('shows.laptop')}>
          {(now, set) => (
            <div className="overflow-x-auto scrollbar-none">
              <div className="min-w-160">
                <PlayerBar
                  label={t('words.song')}
                  form="laptop"
                  song={{
                    title: t('words.song'),
                    detail: t('words.saved'),
                    menu: {
                      label: t('words.actions'),
                      actions: [
                        {
                          key: 'edit',
                          label: t('words.edit'),
                          icon: Pencil,
                          onSelect: () => undefined,
                        },
                        {
                          key: 'copy',
                          label: t('words.duplicate'),
                          icon: Copy,
                          onSelect: () => undefined,
                        },
                      ],
                    },
                  }}
                  transport={{
                    playback: {
                      playing: now.playing,
                      playLabel: t('words.practise'),
                      loop: now.loop,
                      loopLabel: t('words.loop'),
                      onStart: () => set({ ...STOPPED, options: now.options }),
                      onPlay: () => set({ ...now, playing: !now.playing }),
                      onLoop: () => set({ ...now, loop: !now.loop }),
                    },
                    metronome: {
                      on: now.metronome,
                      label: t('words.metronome'),
                      onToggle: () => set({ ...now, metronome: !now.metronome }),
                    },
                    options: (
                      <Button
                        icon={Volume2}
                        label={t('words.settings')}
                        pressed={now.options}
                        onClick={() => set({ ...now, options: !now.options })}
                      />
                    ),
                  }}
                >
                  <span className="flex-1" />
                  <Button label={t('words.saved')} icon={Clock}>
                    {TIME}
                  </Button>
                </PlayerBar>
              </div>
            </div>
          )}
        </Live>
        <Live start={{ ...STOPPED, options: false }} wide title={t('shows.phone')}>
          {(now, set) => (
            <PlayerBar
              label={t('words.song')}
              form="phone"
              transport={{
                playback: {
                  playing: now.playing,
                  playLabel: t('words.practise'),
                  loop: now.loop,
                  loopLabel: t('words.loop'),
                  onStart: () => set({ ...STOPPED, options: now.options }),
                  onPlay: () => set({ ...now, playing: !now.playing }),
                  onLoop: () => set({ ...now, loop: !now.loop }),
                },
                options: (
                  <Button
                    icon={Volume2}
                    label={t('words.settings')}
                    pressed={now.options}
                    onClick={() => set({ ...now, options: !now.options })}
                  />
                ),
              }}
            >
              <Button label={t('words.actions')} icon={Menu} className="ms-auto" />
            </PlayerBar>
          )}
        </Live>
        <Live start={BAND} wide title={t('shows.songLaptop')}>
          {(now, set) => (
            <div className="overflow-x-auto scrollbar-none">
              <div className="min-w-160">
                <SongPlayerBar
                  form="laptop"
                  title={t('words.song')}
                  acts={[]}
                  playback={{
                    playing: now.playing,
                    resumes: true,
                    onStart: () => set({ ...now, playing: false }),
                    onPlay: () => set({ ...now, playing: !now.playing }),
                    speed: now.speed,
                    onSpeed: (speed) => set({ ...now, speed }),
                    click: now.click,
                    onClick: (click) => set({ ...now, click }),
                    loop: now.loop,
                    loopLabel: t('words.loop'),
                    onLoop: () => set({ ...now, loop: !now.loop }),
                  }}
                  mode="practice"
                  onPractice={() => undefined}
                  keysShown={now.keys}
                  onKeysShown={(keys) => set({ ...now, keys })}
                  popped={now.popped}
                  onPopped={(popped) => set({ ...now, popped })}
                  phone={{ view: null }}
                />
              </div>
            </div>
          )}
        </Live>
        <Live start={BAND} wide title={t('shows.songTablet')}>
          {(now, set) => (
            <div className="overflow-x-auto scrollbar-none">
              <div className="min-w-192">
                <SongPlayerBar
                  form="tablet"
                  title={t('words.song')}
                  acts={[]}
                  playback={{
                    playing: now.playing,
                    resumes: true,
                    onStart: () => set({ ...now, playing: false }),
                    onPlay: () => set({ ...now, playing: !now.playing }),
                    speed: now.speed,
                    onSpeed: (speed) => set({ ...now, speed }),
                    click: now.click,
                    onClick: (click) => set({ ...now, click }),
                    loop: now.loop,
                    loopLabel: t('words.loop'),
                    onLoop: () => set({ ...now, loop: !now.loop }),
                  }}
                  mode="practice"
                  onPractice={() => undefined}
                  onEdit={() => undefined}
                  keysShown={now.keys}
                  onKeysShown={(keys) => set({ ...now, keys })}
                  popped={now.popped}
                  onPopped={(popped) => set({ ...now, popped })}
                  phone={{ view: null }}
                />
              </div>
            </div>
          )}
        </Live>
        <Live start={BAND} wide title={t('shows.songPhone')}>
          {(now, set) => (
            <div className="mx-auto w-full max-w-sm">
              <SongPlayerBar
                form="phone"
                title={t('words.song')}
                acts={[]}
                playback={{
                  playing: now.playing,
                  resumes: true,
                  onStart: () => set({ ...now, playing: false }),
                  onPlay: () => set({ ...now, playing: !now.playing }),
                  speed: now.speed,
                  onSpeed: (speed) => set({ ...now, speed }),
                  click: now.click,
                  onClick: (click) => set({ ...now, click }),
                  loop: now.loop,
                  loopLabel: t('words.loop'),
                  onLoop: () => set({ ...now, loop: !now.loop }),
                }}
                mode="practice"
                onPractice={() => undefined}
                keysShown={now.keys}
                onKeysShown={(keys) => set({ ...now, keys })}
                popped={now.popped}
                onPopped={(popped) => set({ ...now, popped })}
                phone={{ view: null }}
              />
            </div>
          )}
        </Live>
      </Specimen>
      <Specimen name="CountInBeat">
        <Show wide>
          <div className="h-60 translate-x-0">
            <CountInBeat count={3} />
          </div>
        </Show>
      </Specimen>
    </>
  )
}
