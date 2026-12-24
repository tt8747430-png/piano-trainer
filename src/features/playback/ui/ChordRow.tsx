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
import { useListFormat } from '@/shared/i18n'
import {
  chordSymbol,
  printedSymbol,
  rootMove,
  voiceLead,
  type Midi,
  type RowPosition,
} from '@/shared/lib/music'
import { notate } from '@/shared/lib/notation'
import { chordSounds, walkSounds } from '@/shared/lib/schedule'
import { usePlayback, usePlayhead } from '@/shared/lib/services'
import { useElementSize, useFitZoom } from '@/shared/lib'
import {
  FloatingActions,
  FloatingPiece,
  FloatingPieceLink,
  FloatingPieces,
  FloatingPlaySplit,
  KeysIcon,
  PlayButton,
  PlayLabel,
  PlayTile,
  RoleLegend,
  RoleTile,
  RoleTiles,
  Row,
  type ShownKeys,
  unmarked,
  usePlayKey,
} from '@/shared/ui'
import { Button } from '@/shared/ui/primitives/button'
import type { RowChord } from '../model/chord-row'
import { chordsMusic } from '../model/chords-music'
import { ROW_TEMPO } from '../model/example-sounds'
import { voicedShown } from '../model/marks'
import { fitStyle } from './fit-style'
import { TappableStaff } from './TappableStaff'

const rowOnsets = (count: number): number[] =>
  Array.from({ length: count }, (_, place) => (place * 2 * 60) / ROW_TEMPO)

interface RowPlayback {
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
  if (!row) throw new Error('A chord or Play of a row was drawn outside <ChordRow>')
  return row
}

export function ChordRow({
  chords,
  position,
  onShow,
  chooses = false,
  children,
}: {
  chords: readonly RowChord[]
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

const STAFF_TEMPO = 120

const BARS_A_LINE = 4

const SPAN_UNITS_A_SCALE = 2460 / 7
const SPAN_MOST_WIDTH = 560

export function RowStaff({ spans = false }: { spans?: boolean }) {
  const { t } = useTranslation('music')
  const { chords, voiced, onShow } = useRow()
  const lines = useMemo(() => {
    const bars = chords.map(({ chord, symbol = chordSymbol(chord) }, place) => ({
      chord,
      symbol,
      keys: voiced[place] ?? [],
    }))
    return Array.from({ length: Math.ceil(bars.length / BARS_A_LINE) }, (_, line) => {
      const from = line * BARS_A_LINE
      const shown = bars.slice(from, from + BARS_A_LINE)
      const music = chordsMusic(shown, { symbols: !spans })
      return { from, count: shown.length, music, score: notate(music) }
    })
  }, [chords, voiced, spans])
  const room = useRef<HTMLDivElement>(null)
  const first = useRef<HTMLDivElement>(null)
  const zoom = useFitZoom(room, first)
  const width = Math.min(useElementSize(room).width, SPAN_MOST_WIDTH)
  const barShown = (from: number) => (bar: number) => {
    const chord = chords[from + bar]?.chord
    const keys = voiced[from + bar] ?? []
    return chord ? voicedShown(chord, keys) : unmarked(keys)
  }
  if (spans)
    return (
      <div
        ref={room}
        role="group"
        aria-label={t('rowChords')}
        className="flex w-full flex-col items-center gap-2"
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
                fill={(width * count) / BARS_A_LINE}
                bands={false}
                continues={line > 0}
                barShown={barShown(from)}
                onShow={onShow}
              />
            ))
          : null}
      </div>
    )
  return (
    <div
      ref={room}
      role="group"
      aria-label={t('rowChords')}
      className="flex max-w-full flex-col gap-2"
    >
      {lines.map(({ from, music, score }, line) => (
        <div
          key={line}
          ref={line === 0 ? first : undefined}
          className="w-max max-w-none"
          style={fitStyle(zoom)}
        >
          <TappableStaff
            music={music}
            score={score}
            firstBar={from + 1}
            tempo={STAFF_TEMPO}
            captions={chords.slice(from, from + BARS_A_LINE).map((chord) => chord.caption)}
            barShown={barShown(from)}
            onShow={onShow}
          />
        </div>
      ))}
    </div>
  )
}

export function RowRoles() {
  const { t } = useTranslation('music')
  const list = useListFormat()
  const { chords, sounding, playChord } = useRow()
  return (
    <div className="flex flex-col gap-4 lg:gap-5">
      <RoleTiles label={t('harmony.roles')}>
        {chords.map(({ chord, caption, symbol, role }, place) => {
          if (!role) return null
          const name = printedSymbol(symbol ?? chordSymbol(chord))
          const next = chords[(place + 1) % chords.length]?.chord ?? chord
          const move = rootMove(chord.root, next.root)
          const said = list([
            t(`harmony.role.${role.role}`),
            ...(role.colour ? [t(`harmony.colour.${role.colour}`)] : []),
          ])
          return (
            <RoleTile
              key={place}
              numeral={caption}
              chord={name}
              role={role}
              label={t('harmony.chip', { numeral: caption ?? name, what: said })}
              sounding={sounding === place}
              onClick={() => playChord(place)}
              move={
                move
                  ? t(`harmony.move.${move.by}.${move.down ? 'down' : 'up'}`)
                  : t('harmony.move.same')
              }
            />
          )
        })}
      </RoleTiles>
      <RoleLegend />
    </div>
  )
}

export function RowPlayLine({ title, detail }: { title: string; detail: string }) {
  const { playing, playRow } = useRow()
  return (
    <Row
      as="link"
      size="place"
      lead={<PlayTile />}
      opens={false}
      current
      title={title}
      detail={detail}
      render={<button type="button" aria-pressed={playing === 'row'} onClick={playRow} />}
    />
  )
}

export function RowPlay({
  variant,
  label,
  practise,
  menuLabel,
  menu,
}: {
  variant: 'pieces' | 'soft'
  label?: string
  practise?: { label: string; caption: string; render: ReactElement } | undefined
  menuLabel?: string
  menu?: (trigger: ReactElement) => ReactNode
}) {
  const { t } = useTranslation(['music', 'player', 'practice'])
  const { playing, playRow, looping, toggleLoop } = useRow()
  usePlayKey(playRow, variant === 'pieces')
  if (variant === 'pieces' && menu && menuLabel)
    return (
      <FloatingActions>
        <FloatingPieces label={t('practice:transport')}>
          <FloatingPiece
            label={t('player:loop')}
            caption={t('player:loop')}
            round
            aria-pressed={looping}
            onClick={toggleLoop}
            className="aria-pressed:bg-foreground aria-pressed:text-background aria-pressed:hover:bg-foreground"
          >
            <Repeat aria-hidden />
          </FloatingPiece>
          <FloatingPlaySplit
            label={label ?? t('music:play')}
            playing={playing === 'row'}
            onPlay={playRow}
            menuLabel={menuLabel}
            menu={menu}
          />
          {practise ? (
            <FloatingPieceLink
              label={practise.label}
              caption={practise.caption}
              render={practise.render}
            >
              <KeysIcon aria-hidden />
            </FloatingPieceLink>
          ) : (
            <span aria-hidden />
          )}
        </FloatingPieces>
      </FloatingActions>
    )
  if (label)
    return (
      <Button variant="soft" onClick={playRow} className="self-start">
        <PlayLabel playing={playing === 'row'}>
          <Play aria-hidden data-icon="inline-start" className="fill-current" />
          {label}
        </PlayLabel>
      </Button>
    )
  return (
    <PlayButton
      label={t('play')}
      playing={playing === 'row'}
      onClick={playRow}
      className="self-start"
    />
  )
}
