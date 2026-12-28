import { ProgressionField } from '@piano/ui/music'
import { MusicPicker, type ShownKeys, usePlayKey } from '@piano/ui/music'
import { Link } from '@tanstack/react-router'
import { Repeat } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { selectProgressions, useSettings } from '@/entities/settings'
import {
  Piano,
  progressionRow,
  type RowChord,
  useProgression,
  ProgressionFunctions,
  ProgressionStaff,
  useShownKeys,
  firstChordShown,
} from '@/features/playback'
import { useScaleName } from '@/shared/i18n'
import {
  keyFromParam,
  modeKey,
  keyParam,
  keysAround,
  numeralChord,
  numeralGrows,
  printedSymbol,
  LEAD_INS,
  CHORD_SIZES,
  type Key,
  type RowPosition,
} from '@piano/music'
import { Button, Group, PlayButton, Row, Toolbar, type MenuItem } from '@piano/ui'
import {
  changedView,
  playedNumerals,
  playerSearch,
  ProgressionPractice,
  rowPosition,
  type ProgressionsView,
} from '@/widgets/progression'
import { ProgressionBetween } from './ProgressionBetween'
import { ProgressionReading } from './ProgressionReading'
import { ProgressionSongs } from './ProgressionSongs'

function ProgressionMusic({
  chords,
  musicKey,
  position,
  onShow,
  menu,
}: {
  chords: readonly RowChord[]
  musicKey: Key
  position: RowPosition
  onShow: (shown: ShownKeys) => void
  menu: { label: string; actions: readonly MenuItem[] }
}) {
  const { t } = useTranslation(['music', 'player', 'practice'])
  const progression = useProgression({ chords, position, onShow, chooses: true })
  const { playing, looping, onPlay, onLoop } = progression
  usePlayKey(onPlay, true)
  return (
    <div className="flex flex-col gap-3">
      <ProgressionFunctions progression={progression} />
      <ProgressionStaff progression={progression} musicKey={musicKey} size="subject" />
      <Toolbar at="page" label={t('practice:transport')}>
        <Button icon={Repeat} pressed={looping} onClick={onLoop}>
          {t('player:loop')}
        </Button>
        <PlayButton label={t('play')} playing={playing === 'row'} onPlay={onPlay} menu={menu} />
      </Toolbar>
    </div>
  )
}

export function ProgressionExplorer({
  view,
  onChange,
  typed,
  name,
  favourite,
  about,
}: {
  view: ProgressionsView
  onChange: (view: ProgressionsView) => void
  typed: boolean
  name: string
  favourite?: ReactNode
  about?: string | undefined
}) {
  const { t } = useTranslation(['music', 'practice'])
  const scaleName = useScaleName()
  const settings = useSettings(selectProgressions)
  const key = keyFromParam(view.key)
  const played = playedNumerals(view)
  const change = (next: Partial<ProgressionsView>) => onChange(changedView(view, next))
  const row = progressionRow(played, key, view.size, { mode: view.mode, names: settings.names })
  const context = `${view.key} ${view.p} ${view.mode} ${view.size} ${settings.voicing} ${settings.inversion} ${view.lead}`
  const [shown, setShown] = useShownKeys(context, firstChordShown(row, rowPosition(settings)))
  const lead = view.lead ?? 'none'
  return (
    <div className="flex flex-col gap-4 lg:gap-7">
      <Piano {...shown} place="page" range={PROGRESSION_KEYS} />
      <div className="flex flex-col gap-4 lg:mx-auto lg:w-full lg:max-w-220 lg:gap-6">
        <div className="flex min-w-0 flex-col gap-4 lg:gap-5">
          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2">
                <h2 className="subject-title">{name}</h2>
                {favourite}
              </div>
              {about ? (
                <p className="ms-0.5 text-sm/[normal] text-pretty text-muted-foreground">{about}</p>
              ) : null}
            </div>
            {view.mode ? (
              <p className="text-lg font-semibold">
                {printedSymbol(scaleName(key.tonic, view.mode))}
              </p>
            ) : null}
            <MusicPicker
              picks="key"
              value={key}
              onChange={(next) => change({ key: keyParam(next) })}
              className="self-start"
            />
          </div>
          {typed ? (
            <div className="grid-fields gap-x-10 gap-y-5">
              <ProgressionField
                progression={view.p}
                musicKey={key}
                inMode={view.mode !== undefined}
                onChange={(p, read) => change({ p, key: keyParam(read) })}
              />
              <ProgressionReading view={view} onChange={change} />
            </div>
          ) : null}
          <ProgressionMusic
            key={context}
            chords={row}
            musicKey={view.mode ? modeKey(key.tonic, view.mode) : key}
            position={rowPosition(settings)}
            onShow={setShown}
            menu={{
              label: t('practice:progressions.plays'),
              actions: [
                ...(played.some(numeralGrows)
                  ? CHORD_SIZES.map((size) => ({
                      key: size,
                      heading: t('practice:progressions.chords'),
                      label: t(`music:chordSize.${size}`),
                      checked: view.size === size,
                      onSelect: () => change({ size }),
                    }))
                  : []),
                ...(['none', ...LEAD_INS] as const).map((each) => ({
                  key: `lead-${each}`,
                  heading: t('practice:progressions.lead.label'),
                  label: t(`practice:progressions.lead.${each}`),
                  checked: lead === each,
                  onSelect: () => change({ lead: each === 'none' ? undefined : each }),
                })),
              ],
            }}
          />
        </div>
        <div className="flex min-w-0 flex-col gap-4 lg:gap-6">
          <ProgressionPractice musicKey={key} inPlayer={playerSearch(view, settings)} />
          <ProgressionBetween
            chords={played.map((numeral) => numeralChord(numeral, key, view.size))}
            musicKey={key}
            onShow={setShown}
          />
          <ProgressionSongs line={view.p} minor={key.minor} modal={view.mode !== undefined} />
          <Group>
            <Row
              as="select"
              title={t('practice:progressions.inChordPlayer')}
              render={<Link to="/practice/chord-player" search={{ p: view.p, key: view.key }} />}
            />
            {typed ? null : (
              <Row
                as="select"
                title={t('practice:patterns.makeFrom')}
                render={
                  <Link to="/practice/progressions/line" search={{ p: view.p, key: view.key }} />
                }
              />
            )}
          </Group>
        </div>
      </div>
    </div>
  )
}

const PROGRESSION_KEYS = keysAround(48, [0, 24], [12, 36])
