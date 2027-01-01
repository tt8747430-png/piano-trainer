import {
  Picker,
  Sheet,
  Stepper,
  Field,
  Group,
  Row,
  Button,
  PlayButton,
  StatusMessage,
} from '@piano/ui'
import { ChordSymbol, MusicPicker } from '@piano/ui/music'
import { Copy, Trash2 } from 'lucide-react'
import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNoteSpelling } from '@piano/ui/lib'
import { CHORD_BEATS } from '@piano/music/arrangement'
import { LayerFloor } from '@piano/ui/lib'
import {
  bassRole,
  chordBass,
  chordPlayed,
  chordSymbol,
  isTableQuality,
  printedChord,
  printedSymbol,
  qualitySuffix,
  NO_CHORD_ENTRY,
  readChordEntry,
  typedChord,
  sameNote,
  spellChord,
  withQuality,
  type Chord,
  type ChordKind,
  type ChordQuality,
  type Key,
} from '@piano/music'
import { isMidiConnected, useMidiChord, useMidiConnection } from '@/features/playback'
import { likeliestChords } from '../model/key-chords'

const BASS_ROLES = ['root', '3rd', '5th', '7th'] as const
const OTHER_BASS = 'other'
const QUALITIES: readonly ChordQuality[] = [
  'maj',
  'min',
  'd7',
  'maj7',
  'm7',
  'sus4',
  'sus2',
  'dim',
  'add9',
  'six',
]
const SUGGESTED = 8

const writtenAlike = (a: Chord, b: Chord) =>
  sameNote(a.root, b.root) && a.quality === b.quality && a.bass === undefined

export function ChordDialog({
  open,
  onOpenChange,
  chord,
  beats,
  wrong,
  musicKey,
  before,
  typed: started,
  onChord,
  onBeats,
  onPlayFrom,
  onDuplicate,
  onRemove,
  floor,
  aside,
}: {
  open: boolean
  onOpenChange(open: boolean): void
  chord: Chord
  beats: number
  wrong: string | null
  musicKey: Key
  before: Chord | undefined
  typed?: string | undefined
  onChord(chord: Chord, played?: 'played'): void
  onBeats(beats: number): void
  onPlayFrom(): void
  onDuplicate(): void
  onRemove(): void
  floor?: number
  aside?: 'start' | 'end'
}) {
  const { t } = useTranslation('practice')
  const spell = useNoteSpelling()
  const [typed, setTyped] = useState<string | null>(started ?? null)
  const field = useRef<HTMLElement | null>(null)
  const readTyped = (text: string) => {
    const entry = readChordEntry(typedChord(text), chord)
    return entry === NO_CHORD_ENTRY ? null : entry
  }
  const read = typed === null ? chord : readTyped(typed)
  const tones = spellChord(chord.root, chord.quality)
  const role = bassRole(chord)
  const offeredRole = BASS_ROLES.find((each) => each === role)
  const kinds: readonly ChordKind[] =
    isTableQuality(chord.quality) && QUALITIES.includes(chord.quality)
      ? QUALITIES
      : [...QUALITIES, chord.quality]
  const suggested = likeliestChords(musicKey, before)
    .filter((each) => !writtenAlike(each, chord))
    .slice(0, SUGGESTED)
  const take = (next: Chord) => {
    setTyped(null)
    onChord(next)
  }
  const connected = isMidiConnected(useMidiConnection().connection)
  useMidiChord((keys) => {
    const struck = chordPlayed(keys, musicKey)
    if (!open || !struck) return
    setTyped(null)
    onChord(struck, 'played')
  })
  return (
    <LayerFloor value={floor ?? 0}>
      <Sheet
        laptop="popover"
        width="w-115"
        height={420}
        open={open}
        onOpenChange={onOpenChange}
        title={printedChord(chord)}
        heading={<ChordSymbol symbol={printedChord(chord)} />}
        {...(aside === undefined ? {} : { aside })}
        {...(started === undefined ? {} : { initialFocus: () => field.current ?? true })}
      >
        <div className="flex flex-col gap-4 lg:gap-3">
          {typed !== null ? (
            <Field
              holds="symbols"
              ref={(node) => {
                field.current = node
              }}
              label={t('chordPlayer.chord.symbol')}
              value={typed}
              problem={
                read || typed.trim() === '' ? undefined : t('chordPlayer.unread', { text: typed })
              }
              onChange={(text) => {
                setTyped(text)
                const chosen = readTyped(text)
                if (chosen) onChord(chosen)
              }}
              onKeyDown={(event) => {
                if (event.key !== 'Enter' || !read) return
                event.preventDefault()
                onOpenChange(false)
              }}
            />
          ) : null}
          <div className="flex flex-col gap-2">
            <Group>
              <Row
                as="static"
                title={t('chordPlayer.chord.name')}
                control={
                  <>
                    <MusicPicker
                      picks="note"
                      naming="chord"
                      label={t('chordPlayer.chord.root')}
                      look="quiet"
                      value={chord.root}
                      onChange={(root) => take({ root, quality: chord.quality })}
                    />
                    <Picker
                      label={t('chordPlayer.chord.quality')}
                      look="quiet"
                      value={qualitySuffix(chord.quality)}
                      options={kinds.map((quality) => ({
                        value: qualitySuffix(quality),
                        label:
                          quality === 'maj'
                            ? t('chordPlayer.chord.major')
                            : quality === 'min'
                              ? t('chordPlayer.chord.minor')
                              : quality === 'dim'
                                ? t('chordPlayer.chord.diminished')
                                : printedSymbol(qualitySuffix(quality)),
                      }))}
                      onChange={(suffix) => {
                        const quality = kinds.find((each) => qualitySuffix(each) === suffix)
                        if (quality) take(withQuality(chord, quality))
                      }}
                    />
                  </>
                }
              />
              <Row
                as="static"
                title={t('chordPlayer.chord.bass')}
                control={
                  <Picker
                    label={t('chordPlayer.chord.bass')}
                    look="quiet"
                    value={offeredRole ?? OTHER_BASS}
                    options={[
                      ...BASS_ROLES.flatMap((role) => {
                        const tone = tones.find((each) => each.role === role)
                        if (!tone && role !== 'root') return []
                        return [
                          {
                            value: role,
                            label:
                              role === 'root' || !tone
                                ? t('chordPlayer.chord.bassRoot', { note: spell(chord.root) })
                                : spell(tone.note),
                          },
                        ]
                      }),
                      ...(offeredRole === undefined && chord.bass
                        ? [{ value: OTHER_BASS, label: spell(chord.bass) }]
                        : []),
                    ]}
                    onChange={(role) => {
                      if (role === OTHER_BASS) return
                      const tone = tones.find((each) => each.role === role)
                      const { bass: _bass, bassQuality: _lower, ...plain } = chord
                      take(
                        role === 'root' || !tone
                          ? plain
                          : { ...plain, bass: chordBass(chord.root, chord.quality, tone.note) },
                      )
                    }}
                  />
                }
              />
              <Row
                as="static"
                title={t('chordPlayer.chord.length')}
                control={
                  <Stepper
                    label={t('chordPlayer.chord.length')}
                    value={beats}
                    min={CHORD_BEATS.min}
                    max={CHORD_BEATS.max}
                    format={(count) => t('chordPlayer.chord.beats', { count })}
                    decrease={t('chordPlayer.chord.shorter')}
                    increase={t('chordPlayer.chord.longer')}
                    onChange={onBeats}
                  />
                }
              />
            </Group>
            {connected ? (
              <p className="px-4 text-sm text-muted-foreground lg:px-0">
                {t('chordPlayer.chord.playIt')}
              </p>
            ) : null}
            {wrong === null ? null : (
              <StatusMessage look="line" className="px-4 lg:px-0" title={wrong} />
            )}
          </div>
          <Group surface="bare" tag="h3" title={t('chordPlayer.chord.suggested')}>
            <ul className="grid grid-cols-4 gap-2">
              {suggested.map((each) => (
                <li key={chordSymbol(each)} className="flex min-w-0">
                  <Button
                    tone="outline"
                    onClick={() => take(each)}
                    size="compact"
                    className="min-w-0 flex-1 text-lg"
                  >
                    <ChordSymbol symbol={printedChord(each)} />
                  </Button>
                </li>
              ))}
            </ul>
          </Group>
          <div className="flex flex-wrap gap-2">
            <Button
              tone="destructive-ghost"
              label={t('chordPlayer.chord.remove')}
              icon={Trash2}
              onClick={onRemove}
            />
            <Button tone="quiet" icon={Copy} className="px-3" onClick={onDuplicate}>
              {t('chordPlayer.chord.duplicate')}
            </Button>
            <PlayButton
              playing={false}
              onPlay={onPlayFrom}
              className="h-auto min-h-11 min-w-0 flex-1 basis-32 px-3 whitespace-normal"
            >
              {t('chordPlayer.chord.playFrom')}
            </PlayButton>
          </div>
        </div>
      </Sheet>
    </LayerFloor>
  )
}
