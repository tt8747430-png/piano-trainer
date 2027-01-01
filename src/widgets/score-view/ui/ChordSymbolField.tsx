import { Button } from '@piano/ui'
import { List, WandSparkles } from 'lucide-react'
import { useId, useState, type KeyboardEvent } from 'react'
import { useTranslation } from 'react-i18next'
import {
  chordSuggestions,
  useEditorState,
  useEditorActions,
  useEditorStore,
  useScoreEditorContext,
  writtenPitchAt,
} from '@/features/edit-score'
import { chordAt, chordWrittenAt, type Draft } from '@/entities/piece'
import {
  chordSymbol,
  NO_CHORD_ENTRY,
  spellChord,
  printedSymbol,
  readChordEntry,
  readChordSymbol,
  namedRoots,
  typedChord,
  type Chord,
  type Tick,
} from '@piano/music'
import { keepFocus, cn, useNoteSpelling } from '@piano/ui/lib'
import { builderOf } from '../model/chord-builder'
import { useFieldText } from '../model/use-field-text'
import { ChordBuilder } from './ChordBuilder'
import { typedStops } from '../model/typed-stops'
import { useWriteOnLeave } from '../model/use-write-on-leave'
import { useChordRoots } from '../model/use-chord-roots'
import { useFieldDocked } from './field-docked'
import { SheetField } from './SheetField'

const SHOWN = 6

export function ChordSymbolField({ anchor }: { anchor: HTMLElement | null }) {
  const { t } = useTranslation('editor')
  const spell = useNoteSpelling()
  const { dispatch } = useEditorActions()
  const store = useEditorStore()
  const { view } = useScoreEditorContext()
  const draft = useEditorState((state) => state.draft)
  const caret = useEditorState((state) => state.caret)
  const roots = useChordRoots()
  const nameOf = (chord: Chord | undefined) => (chord ? namedRoots(chordSymbol(chord), roots) : '')
  const pitchAt = (music: Draft, tick: Tick) => writtenPitchAt(music, tick, 'chords', view)
  const readAt = (music: Draft, tick: Tick, chord: Chord | undefined) =>
    chord && pitchAt(music, tick).chordOf(chord)
  const at = String(caret)
  const written = readAt(draft, caret, chordWrittenAt(draft, caret))
  const shown = nameOf(written)
  const { text, setText, wrong, markWrong } = useFieldText(shown, at)
  const typed = text.trim()

  const write = (symbol = typed): boolean => {
    const { draft: music, caret: tick } = store.getState()
    const before = readAt(music, tick, chordWrittenAt(music, tick))
    if (symbol === nameOf(before)) return true
    const previous = tick > 0 ? readAt(music, tick, chordAt(music, tick - 1)) : undefined
    const chord =
      symbol === '' ? NO_CHORD_ENTRY : readChordEntry(typedChord(symbol, roots), previous)
    if (chord === NO_CHORD_ENTRY) {
      if (before) dispatch({ type: 'delete' })
      return true
    }
    if (!chord) return false
    dispatch({ type: 'chord', chord: pitchAt(music, tick).soundingChord(chord) })
    return true
  }
  const go = (direction: -1 | 1, by: 'step' | 'bar' = 'step') => {
    setActive(null)
    if (!write()) markWrong()
    else dispatch({ type: 'move', by, direction })
  }
  const closing = useWriteOnLeave(() => {
    const { layer, caret: tick } = store.getState()
    if (layer === 'chords' && String(tick) === at) write()
  })
  const choose = (chord: Chord) => {
    dispatch({ type: 'chord', chord: pitchAt(draft, caret).soundingChord(chord) })
    dispatch({ type: 'move', by: 'step', direction: 1 })
  }
  const offered = chordSuggestions(
    draft,
    caret,
    text === shown ? '' : typedChord(text, roots),
    pitchAt(draft, caret),
  ).slice(0, SHOWN)
  const [builder, setBuilder] = useState(false)
  const inRow = useFieldDocked() && !builder
  const [active, setActive] = useState<number | null>(null)
  const list = useId()
  const optionId = (index: number) => `${list}-${index}`
  const onKey = ({ key, shiftKey }: KeyboardEvent): boolean => {
    if (!builder && (key === 'ArrowDown' || key === 'ArrowUp') && offered.length > 0) {
      const step = key === 'ArrowDown' ? 1 : -1
      setActive((was) =>
        was === null
          ? step > 0
            ? 0
            : offered.length - 1
          : (was + step + offered.length) % offered.length,
      )
    } else if (!builder && key === 'Enter' && active !== null && offered[active]) {
      choose(offered[active])
      setActive(null)
    } else if (key === ' ') go(shiftKey ? -1 : 1)
    else if (key === 'Tab') go(shiftKey ? -1 : 1, 'bar')
    else return false
    return true
  }
  const placeNow = () => {
    const { draft: music, caret: tick } = store.getState()
    return { at: String(tick), shown: nameOf(readAt(music, tick, chordWrittenAt(music, tick))) }
  }
  const typeText = (next: string) => {
    setActive(null)
    const stops = typedStops(text, next, ' ')
    if (!stops) {
      setText(next)
      return
    }
    for (const { text: symbol } of stops.entries) {
      if (!write(symbol.trim())) {
        markWrong({ ...placeNow(), text: symbol })
        return
      }
      dispatch({ type: 'move', by: 'step', direction: 1 })
    }
    if (stops.rest !== '') setText(stops.rest, placeNow())
  }
  return (
    <SheetField
      kind="chord"
      anchor={anchor}
      label={t('chord.symbol')}
      text={text}
      onText={typeText}
      at={at}
      error={wrong ? t('chord.invalid') : undefined}
      onGo={go}
      onKey={onKey}
      suggested={
        builder
          ? undefined
          : {
              list,
              active: active !== null && offered[active] ? optionId(active) : undefined,
            }
      }
      onClose={() => {
        if (!write() && !wrong) markWrong()
        else {
          closing()
          view.openField(null)
        }
      }}
    >
      <div className={inRow ? 'flex items-center gap-1' : 'contents'}>
        {builder ? (
          <ChordBuilder
            from={builderOf(readChordSymbol(typedChord(typed, roots)))}
            onChord={(chord) => setText(nameOf(chord))}
            replaces={written !== undefined}
            onWrite={() => go(1)}
          />
        ) : (
          <div
            id={list}
            role="listbox"
            aria-label={t('chord.suggested')}
            className={
              inRow
                ? 'flex min-w-0 flex-1 scroll-edges-x overflow-x-auto scrollbar-none'
                : 'flex w-56 flex-col'
            }
          >
            {offered.map((chord, index) => {
              const symbol = chordSymbol(chord)
              const notes = spellChord(chord.root, chord.quality).map((tone) => spell(tone.note))
              return (
                <button
                  key={symbol}
                  id={optionId(index)}
                  type="button"
                  role="option"
                  aria-selected={index === active}
                  onPointerDown={keepFocus}
                  onClick={() => choose(chord)}
                  className="flex h-10 shrink-0 items-center justify-between gap-3 rounded-control px-3 text-left reacts aria-selected:reacts-hover focus-visible:-outline-offset-3 pointer-coarse:h-11"
                >
                  <span className="font-score text-sm leading-none font-bold whitespace-nowrap text-foreground">
                    {namedRoots(printedSymbol(symbol), roots)}
                  </span>
                  <span
                    className={cn(
                      'text-xs text-muted-foreground',
                      inRow ? 'whitespace-nowrap' : 'truncate',
                    )}
                  >
                    {(chord.bass ? [spell(chord.bass), ...notes] : notes).join(' ')}
                  </span>
                </button>
              )
            })}
          </div>
        )}
        <div
          aria-hidden
          className={cn('shrink-0 bg-border', inRow ? 'h-7 w-px' : 'mx-3 my-1 h-px')}
        />
        <Button
          tone="ghost"
          icon={builder ? List : WandSparkles}
          title={inRow ? t('chord.build') : undefined}
          onPointerDown={keepFocus}
          onClick={() => {
            setActive(null)
            setBuilder(!builder)
          }}
          className="justify-start"
        >
          <span className={inRow ? 'sr-only' : undefined}>
            {builder ? t('chord.suggested') : t('chord.build')}
          </span>
        </Button>
      </div>
    </SheetField>
  )
}
