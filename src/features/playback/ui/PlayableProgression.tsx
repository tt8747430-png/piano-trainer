import { useElementSize, useListFormat } from '@piano/ui/lib'
import {
  ChordFunctionLegend,
  ChordFunctionTile,
  ChordFunctionTiles,
  type ShownKeys,
  unmarked,
  usePlayKey,
} from '@piano/ui/music'
import { Play, Repeat } from 'lucide-react'
import {
  createContext,
  use,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactElement,
  type ReactNode,
} from 'react'
import { useTranslation } from 'react-i18next'
import {
  chordSymbol,
  printedSymbol,
  rootMove,
  voiceLead,
  type Key,
  type Midi,
  type RowPosition,
} from '@piano/music'
import { chordSounds, walkSounds } from '@/shared/lib/schedule'
import { usePlayback, usePlayhead } from '@/shared/lib/services'
import {
  KeysIcon,
  type MenuItem,
  PlayButton,
  Row,
  IconTile,
  ActionBar,
  ActionBarButton,
  ActionBarPlay,
} from '@piano/ui'
import type { RowChord } from '../model/chord-row'
import { chordsMusic } from '../model/chords-music'
import { BARS_A_LINE, STAFF_TEMPO, staffLines } from '../model/staff-lines'
import { ROW_TEMPO } from '../model/example-sounds'
import { voicedShown } from '../model/marks'
import { TappableLines } from './TappableLines'
import { TappableStaff } from './TappableStaff'

const rowOnsets = (count: number): number[] =>
  Array.from({ length: count }, (_, place) => (place * 2 * 60) / ROW_TEMPO)

interface RowPlayback {
  readonly musicKey: Key | undefined
  readonly chords: readonly RowChord[]
  readonly voiced: readonly (readonly Midi[])[]
  readonly onShow: (shown: ShownKeys) => void
  readonly playing: 'row' | number | null
  readonly sounding: number | null
  readonly looping: boolean
  toggleLoop(): void
  playRow(): void
  playChord(place: number): void
}

const RowContext = createContext<RowPlayback | null>(null)

function useRow(): RowPlayback {
  const row = use(RowContext)
  if (!row) throw new Error('A chord or Play of a row was drawn outside <PlayableProgression>')
  return row
}

export function PlayableProgression({
  chords,
  musicKey,
  position,
  onShow,
  chooses = false,
  children,
}: {
  chords: readonly RowChord[]
  musicKey?: Key
  position?: RowPosition | undefined
  onShow: (shown: ShownKeys) => void
  chooses?: boolean
  children: ReactNode
}) {
  const playback = usePlayback<'row' | number>()
  const inversion = position?.inversion
  const nearest = position?.nearest
  const voiced = useMemo(
    () =>
      voiceLead(
        chords.map(({ chord }) => chord),
        inversion === undefined || nearest === undefined ? undefined : { inversion, nearest },
      ),
    [chords, inversion, nearest],
  )
  const onsets = useMemo(() => rowOnsets(voiced.length), [voiced.length])
  const walking = usePlayhead(playback.playing === 'row' ? playback.handle : null, onsets)
  const [looping, setLooping] = useState(false)
  const [chosen, setChosen] = useState(0)
  const ended = useRef({ row: false, stopped: false })
  const rowSounds = () => walkSounds(voiced, { arpeggio: false, tempo: ROW_TEMPO })
  const { playing, start } = playback
  useEffect(() => {
    const was = ended.current
    if (playing === 'row') was.row = true
    else if (playing === null && was.row && looping && !was.stopped)
      start('row', walkSounds(voiced, { arpeggio: false, tempo: ROW_TEMPO }))
    else was.row = false
  }, [playing, looping, start, voiced])
  const row: RowPlayback = {
    chords,
    musicKey,
    voiced,
    onShow,
    playing: playback.playing,
    sounding:
      typeof playback.playing === 'number' && playback.playing >= 0
        ? playback.playing
        : (walking ?? (chooses && playback.playing === null ? chosen : null)),
    looping,
    toggleLoop: () => setLooping((was) => !was),
    playRow: () => {
      onShow(unmarked(voiced.flat()))
      ended.current.stopped = playback.playing === 'row'
      playback.toggle('row', rowSounds)
    },
    playChord: (place) => {
      setChosen(place)
      const chord = chords[place]?.chord
      const keys = voiced[place] ?? []
      onShow(chord ? voicedShown(chord, keys) : unmarked(keys))
      playback.toggle(place, () => chordSounds(keys, { arpeggio: false }))
    },
  }
  return (
    <RowContext value={row}>
      <div className="flex flex-col gap-3">{children}</div>
    </RowContext>
  )
}

const SPAN_UNITS_A_SCALE = 2460 / 7
const SPAN_MOST_WIDTH = 560
const SPAN_OPENING_SHARE = 0.45

const spanShare = (bars: number) =>
  SPAN_OPENING_SHARE + ((1 - SPAN_OPENING_SHARE) * bars) / BARS_A_LINE

export function ProgressionStaff({ spans = false }: { spans?: boolean }) {
  const { t } = useTranslation('music')
  const { chords, musicKey, voiced, onShow } = useRow()
  const lines = useMemo(
    () =>
      staffLines(
        chords.map(({ chord, symbol = chordSymbol(chord) }, place) => ({
          chord,
          symbol,
          keys: voiced[place] ?? [],
        })),
        (shown) => chordsMusic(shown, { symbols: !spans, ...(musicKey ? { key: musicKey } : {}) }),
      ),
    [chords, musicKey, voiced, spans],
  )
  const room = useRef<HTMLDivElement>(null)
  const width = Math.min(useElementSize(room).width, SPAN_MOST_WIDTH)
  const shownAt = (place: number) => {
    const chord = chords[place]?.chord
    const keys = voiced[place] ?? []
    return chord ? voicedShown(chord, keys) : unmarked(keys)
  }
  if (spans)
    return (
      <div
        ref={room}
        role="group"
        aria-label={t('rowChords')}
        className="flex w-full flex-col items-start gap-2"
      >
        {width > 0
          ? lines.map(({ from, count, music, score }, line) => (
              <TappableStaff
                key={line}
                music={music}
                score={score}
                firstBar={from + 1}
                tempo={STAFF_TEMPO}
                scale={width / SPAN_UNITS_A_SCALE}
                fill={width * spanShare(count)}
                bands={false}
                barShown={(bar) => shownAt(from + bar)}
                onShow={onShow}
              />
            ))
          : null}
      </div>
    )
  return (
    <div role="group" aria-label={t('rowChords')} className="max-w-full">
      <TappableLines
        lines={lines}
        captions={chords.map(({ caption }) => caption)}
        shownAt={shownAt}
        onShow={onShow}
      />
    </div>
  )
}

export function ProgressionFunctions() {
  const { t } = useTranslation('music')
  const list = useListFormat()
  const { chords, sounding, looping, playChord } = useRow()
  const stepAfter = (place: number) => {
    const from = chords[place]
    const to = chords[place + 1] ?? (looping ? chords[0] : undefined)
    if (!from || !to) return undefined
    const move = rootMove(from.chord.root, to.chord.root)
    return move ? t(`harmony.move.${move.by}.${move.down ? 'down' : 'up'}`) : t('harmony.move.same')
  }
  return (
    <div className="flex flex-col gap-4 lg:gap-5">
      <ChordFunctionTiles label={t('harmony.roles')}>
        {chords.map(({ chord, caption, symbol, role }, place) => {
          if (!role) return null
          const name = printedSymbol(symbol ?? chordSymbol(chord))
          const said = list([
            t(`harmony.role.${role.role}`),
            ...(role.colour ? [t(`harmony.colour.${role.colour}`)] : []),
          ])
          return (
            <ChordFunctionTile
              key={place}
              numeral={caption}
              chord={name}
              role={role}
              label={t('harmony.chip', { numeral: caption ?? name, what: said })}
              sounding={sounding === place}
              onClick={() => playChord(place)}
              move={stepAfter(place)}
            />
          )
        })}
      </ChordFunctionTiles>
      <ChordFunctionLegend />
    </div>
  )
}

export function ProgressionPlayRow({ title, detail }: { title: string; detail: string }) {
  const { playing, playRow } = useRow()
  return (
    <Row
      as="link"
      size="place"
      lead={<IconTile icon={Play} paint="yellow" size="medium" />}
      opens={false}
      current
      title={title}
      detail={detail}
      render={<button type="button" aria-pressed={playing === 'row'} onClick={playRow} />}
    />
  )
}

export function ProgressionPlayButton({
  variant,
  label,
  practise,
  menu,
}: {
  variant: 'bar' | 'outline'
  label?: string
  practise?: { label: string; caption: string; render: ReactElement } | undefined
  menu?: { label: string; actions: readonly MenuItem[] }
}) {
  const { t } = useTranslation(['music', 'player', 'practice'])
  const { playing, playRow, looping, toggleLoop } = useRow()
  usePlayKey(playRow, variant === 'bar')
  if (variant === 'bar' && menu)
    return (
      <ActionBar label={t('practice:transport')}>
        <ActionBarButton
          label={t('player:loop')}
          icon={Repeat}
          pressed={looping}
          onClick={toggleLoop}
        />
        <ActionBarPlay
          label={label ?? t('music:play')}
          playing={playing === 'row'}
          onPlay={playRow}
          menu={menu}
        />
        {practise ? (
          <ActionBarButton
            label={practise.label}
            caption={practise.caption}
            icon={KeysIcon}
            render={practise.render}
          />
        ) : null}
      </ActionBar>
    )
  if (label)
    return (
      <PlayButton look="labelled" label={label} playing={playing === 'row'} onClick={playRow} />
    )
  return <PlayButton label={t('play')} playing={playing === 'row'} onClick={playRow} />
}
