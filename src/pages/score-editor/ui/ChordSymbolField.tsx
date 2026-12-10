import { WandSparkles } from 'lucide-react'
import { useState, type KeyboardEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { chordAt, chordSuggestions, chordWrittenAt } from '@/features/score-editor'
import {
  chordSymbol,
  NO_CHORD_ENTRY,
  printedSymbol,
  readChordEntry,
  readChordSymbol,
  rootsInCapitals,
  type Chord,
} from '@/shared/lib/music'
import { useEditorState, useScoreEditorContext } from '../model/editor-context'
import { wizardOf } from '../model/chord-wizard'
import { useFieldText } from '../model/use-field-text'
import { ChordWizard } from './ChordWizard'
import { SheetField } from './SheetField'

export function ChordSymbolField({ anchor }: { anchor: HTMLElement | null }) {
  const { t } = useTranslation('editor')
  const {
    actions: { dispatch },
    view,
  } = useScoreEditorContext()
  const draft = useEditorState((state) => state.draft)
  const caret = useEditorState((state) => state.caret)
  const at = String(caret)
  const written = chordWrittenAt(draft, caret)
  const shown = written ? chordSymbol(written) : ''
  const { text, setText, wrong, markWrong } = useFieldText(shown, at)
  const typed = text.trim()

  const write = (): boolean => {
    if (typed === shown) return true
    const previous = caret > 0 ? chordAt(draft, caret - 1) : undefined
    const chord = typed === '' ? NO_CHORD_ENTRY : readChordEntry(rootsInCapitals(typed), previous)
    if (chord === NO_CHORD_ENTRY) {
      if (written) dispatch({ type: 'delete' })
      return true
    }
    if (!chord) return false
    dispatch({ type: 'chord', chord })
    return true
  }
  const go = (direction: -1 | 1, by: 'step' | 'bar' = 'step') => {
    if (!write()) markWrong()
    else dispatch({ type: 'move', by, direction })
  }
  const onKey = ({ key, shiftKey }: KeyboardEvent<HTMLInputElement>): boolean => {
    if (key === ' ') go(shiftKey ? -1 : 1)
    else if (key === 'Tab') go(shiftKey ? -1 : 1, 'bar')
    else return false
    return true
  }
  const choose = (chord: Chord) => {
    dispatch({ type: 'chord', chord })
    dispatch({ type: 'move', by: 'step', direction: 1 })
  }
  const offered = chordSuggestions(draft, caret, text === shown ? '' : text)
  const [wizard, setWizard] = useState(false)
  return (
    <SheetField
      kind="chord"
      anchor={anchor}
      label={t('chord.symbol')}
      text={text}
      onText={setText}
      at={at}
      error={wrong ? t('chord.invalid') : undefined}
      onGo={go}
      onKey={onKey}
      onClose={() => {
        write()
        view.openField(null)
      }}
      beside={
        <button
          type="button"
          aria-label={t('chord.wizard')}
          title={t('chord.wizard')}
          aria-pressed={wizard}
          onPointerDown={(event) => event.preventDefault()}
          onClick={() => setWizard(!wizard)}
          className="grid size-11 shrink-0 place-items-center rounded-control text-muted-foreground choice"
        >
          <WandSparkles aria-hidden className="size-5" />
        </button>
      }
    >
      {wizard ? (
        <ChordWizard
          from={wizardOf(readChordSymbol(rootsInCapitals(typed)))}
          onChord={(chord) => setText(chordSymbol(chord))}
          onAdd={() => go(1)}
        />
      ) : offered.length > 0 ? (
        <div
          role="group"
          aria-label={t('chord.suggested')}
          className="flex max-h-41 max-w-[min(22rem,calc(100vw-2rem))] flex-wrap gap-1 overflow-y-auto overscroll-contain scrollbar-none"
        >
          {offered.map((chord) => {
            const symbol = chordSymbol(chord)
            return (
              <button
                key={symbol}
                type="button"
                onPointerDown={(event) => event.preventDefault()}
                onClick={() => choose(chord)}
                className="h-11 min-w-11 shrink-0 rounded-control border border-border bg-card px-2.5 font-display text-lg font-semibold whitespace-nowrap text-card-foreground transition-colors duration-200 ease-out hover:bg-chosen focus-visible:-outline-offset-3"
              >
                {printedSymbol(symbol)}
              </button>
            )
          })}
        </div>
      ) : null}
    </SheetField>
  )
}
