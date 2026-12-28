import { useListFormat } from '@piano/ui/lib'
import { ChordFunctionTiles, type ShownKeys, unmarked, usePlayKey } from '@piano/ui/music'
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
import { KeysIcon, type MenuItem, PlayButton, Row, Toolbar, Button } from '@piano/ui'
import type { RowChord } from '../model/chord-row'
import { chordsMusic } from '../model/chords-music'
import type { MusicSize } from '../model/music-lines'
import { ROW_TEMPO, STAFF_TEMPO } from '../model/example-sounds'
import { voicedShown } from '../model/marks'
import { WrittenMusic } from './WrittenMusic'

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

export function ProgressionStaff({ size = 'example' }: { size?: MusicSize }) {
  const { t } = useTranslation('music')
  const { chords, musicKey, voiced, onShow } = useRow()
  const music = useMemo(
    () =>
      chordsMusic(
        chords.map(({ chord, symbol = chordSymbol(chord) }, place) => ({
          chord,
          symbol,
          keys: voiced[place] ?? [],
        })),
        musicKey ? { key: musicKey } : {},
      ),
    [chords, musicKey, voiced],
  )
  return (
    <WrittenMusic
      music={music}
      tempo={STAFF_TEMPO}
      size={size}
      label={t('rowChords')}
      shows={size === 'subject' ? 'notes' : 'names'}
      captions={chords.map(({ caption }) => caption)}
      keysAt={(place) => {
        const chord = chords[place]?.chord
        const keys = voiced[place] ?? []
        return chord ? voicedShown(chord, keys) : unmarked(keys)
      }}
      onShow={onShow}
    />
  )
}

export function ProgressionFunctions() {
  const { t } = useTranslation('music')
  const list = useListFormat()
  const { chords, playing, sounding, looping, playChord } = useRow()
  const stepAfter = (place: number) => {
    const from = chords[place]
    const to = chords[place + 1] ?? (looping ? chords[0] : undefined)
    if (!from || !to) return undefined
    const move = rootMove(from.chord.root, to.chord.root)
    return move ? t(`harmony.move.${move.by}.${move.down ? 'down' : 'up'}`) : t('harmony.move.same')
  }
  const tiles = chords.flatMap(({ chord, caption, symbol, role }, place) => {
    if (!role) return []
    const name = printedSymbol(symbol ?? chordSymbol(chord))
    const said = list([
      t(`harmony.role.${role.role}`),
      ...(role.colour ? [t(`harmony.colour.${role.colour}`)] : []),
    ])
    return [
      {
        place,
        numeral: caption,
        chord: name,
        role,
        label: t('harmony.chip', { numeral: caption ?? name, what: said }),
        move: stepAfter(place),
      },
    ]
  })
  const marked = tiles.findIndex(({ place }) => place === sounding)
  return (
    <ChordFunctionTiles
      label={t('harmony.roles')}
      chords={tiles}
      sounding={playing === null ? null : marked}
      chosen={playing === null ? marked : null}
      onPlay={(at) => {
        const tile = tiles[at]
        if (tile) playChord(tile.place)
      }}
      legend
    />
  )
}

export function ProgressionPlayRow({ title, detail }: { title: string; detail: string }) {
  const { playing, playRow } = useRow()
  return (
    <Row
      size="place"
      icon={Play}
      paint="yellow"
      aria-pressed={playing === 'row'}
      title={title}
      detail={detail}
      onClick={playRow}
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
      <Toolbar at="page" label={t('practice:transport')}>
        <Button icon={Repeat} pressed={looping} onClick={toggleLoop}>
          {t('player:loop')}
        </Button>
        <PlayButton
          label={label ?? t('music:play')}
          playing={playing === 'row'}
          onPlay={playRow}
          menu={menu}
        />
        {practise ? (
          <Button label={practise.label} icon={KeysIcon} render={practise.render}>
            {practise.caption}
          </Button>
        ) : null}
      </Toolbar>
    )
  if (label)
    return (
      <PlayButton playing={playing === 'row'} onPlay={playRow}>
        {label}
      </PlayButton>
    )
  return <PlayButton label={t('play')} playing={playing === 'row'} onPlay={playRow} />
}
