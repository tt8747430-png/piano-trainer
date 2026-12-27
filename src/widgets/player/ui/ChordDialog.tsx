import { Copy, Play, Trash2 } from 'lucide-react'
import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNoteSpelling } from '@/shared/i18n'
import { cn } from '@piano/ui/lib'
import { CHORD_BEATS } from '@/shared/lib/arrangement'
import { LayerFloor } from '@piano/ui/lib'
import {
  chordBass,
  chordSymbol,
  isTableQuality,
  printedChord,
  printedSymbol,
  qualitySuffix,
  NO_CHORD_ENTRY,
  readChordEntry,
  rootsInCapitals,
  sameNote,
  spellChord,
  type Chord,
  type ChordKind,
  type ChordQuality,
  type Key,
} from '@/shared/lib/music'
import { LeadSymbol, NotePicker } from '@/shared/ui'
import { Picker, Sheet, SheetContent, Stepper, TypedField } from '@piano/ui'
import { likeliestChords } from '../model/key-chords'
import { POP, SheetAct, SheetCard, SheetRow, SheetSection } from './sheet-parts'

const BASS_ROLES = ['root', '3rd', '5th', '7th'] as const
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

const sameChord = (a: Chord, b: Chord) =>
  sameNote(a.root, b.root) && a.quality === b.quality && a.bass === undefined

export function ChordDialog({
  open,
  onOpenChange,
  chord,
  beats,
  wrong,
  musicKey,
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
  typed?: string | undefined
  onChord(chord: Chord): void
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
  const field = useRef<HTMLInputElement>(null)
  const readTyped = (text: string) => {
    const entry = readChordEntry(rootsInCapitals(text), chord)
    return entry === NO_CHORD_ENTRY ? null : entry
  }
  const read = typed === null ? chord : readTyped(typed)
  const tones = spellChord(chord.root, chord.quality)
  const bassRole =
    chord.bass === undefined
      ? 'root'
      : (tones.find((tone) => tone.note.letter === chord.bass?.letter)?.role ?? 'root')
  const kinds: readonly ChordKind[] =
    isTableQuality(chord.quality) && QUALITIES.includes(chord.quality)
      ? QUALITIES
      : [...QUALITIES, chord.quality]
  const suggested = likeliestChords(musicKey)
    .filter((each) => !sameChord(each, chord))
    .slice(0, SUGGESTED)
  const take = (next: Chord) => {
    setTyped(null)
    onChord(next)
  }
  return (
    <LayerFloor value={floor ?? 0}>
      <Sheet at={{ width: 'w-115', tall: 420 }} open={open} onOpenChange={onOpenChange}>
        <SheetContent
          title={printedChord(chord)}
          heading={<LeadSymbol text={printedChord(chord)} />}
          {...(aside === undefined ? {} : { aside })}
          {...(started === undefined ? {} : { initialFocus: () => field.current ?? true })}
        >
          <div className="flex flex-col gap-4 lg:gap-3">
            {typed !== null ? (
              <TypedField
                ref={field}
                label={t('chordPlayer.chord.symbol')}
                value={typed}
                error={read ? null : t('chordPlayer.unread', { text: typed })}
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
              <SheetCard>
                <SheetRow label={t('chordPlayer.chord.name')}>
                  <NotePicker
                    chord
                    label={t('chordPlayer.chord.root')}
                    bare
                    className={cn(POP, 'min-w-18')}
                    value={chord.root}
                    onChange={(root) => take({ root, quality: chord.quality })}
                  />
                  <Picker
                    label={t('chordPlayer.chord.quality')}
                    look="bare"
                    className={cn(POP, 'min-w-30')}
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
                      if (quality) take({ root: chord.root, quality })
                    }}
                  />
                </SheetRow>
                <SheetRow label={t('chordPlayer.chord.bass')}>
                  <Picker
                    label={t('chordPlayer.chord.bass')}
                    look="bare"
                    className={cn(POP, 'min-w-34')}
                    value={bassRole}
                    options={BASS_ROLES.flatMap((role) => {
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
                    })}
                    onChange={(role) => {
                      const tone = tones.find((each) => each.role === role)
                      const { bass: _bass, ...plain } = chord
                      take(
                        role === 'root' || !tone
                          ? plain
                          : { ...plain, bass: chordBass(chord.root, chord.quality, tone.note) },
                      )
                    }}
                  />
                </SheetRow>
                <SheetRow label={t('chordPlayer.chord.length')}>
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
                </SheetRow>
              </SheetCard>
              {wrong === null ? null : (
                <p role="alert" className="px-4 text-sm text-destructive">
                  {wrong}
                </p>
              )}
            </div>
            <SheetSection title={t('chordPlayer.chord.suggested')}>
              <ul className="grid grid-cols-4 gap-2">
                {suggested.map((each) => (
                  <li key={chordSymbol(each)} className="flex min-w-0">
                    <button
                      type="button"
                      onClick={() => take(each)}
                      className="h-11 min-w-0 flex-1 rounded-control bg-card text-lg font-medium line-out transition-colors duration-quick hover:duration-0 ease-out hover:bg-muted"
                    >
                      <LeadSymbol text={printedChord(each)} />
                    </button>
                  </li>
                ))}
              </ul>
            </SheetSection>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={onRemove}
                aria-label={t('chordPlayer.chord.remove')}
                title={t('chordPlayer.chord.remove')}
                className="grid size-11 shrink-0 place-items-center rounded-control bg-destructive/12 text-destructive transition-colors duration-quick hover:duration-0 ease-out hover:bg-destructive/20"
              >
                <Trash2 aria-hidden className="size-5" />
              </button>
              <SheetAct icon={<Copy aria-hidden className="size-5" />} onClick={onDuplicate}>
                {t('chordPlayer.chord.duplicate')}
              </SheetAct>
              <SheetAct
                icon={<Play aria-hidden className="size-5 fill-current" />}
                onClick={onPlayFrom}
              >
                {t('chordPlayer.chord.playFrom')}
              </SheetAct>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </LayerFloor>
  )
}
