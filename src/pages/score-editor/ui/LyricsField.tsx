import { ChevronDown, ChevronUp, Languages, TextQuote } from 'lucide-react'
import { fullLayout } from '@/entities/piece'
import { useState, type KeyboardEvent, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { caretLine, sungAt, sungNear, syllableAt, verseCount } from '@/features/edit-score'
import { Button } from '@/shared/ui/primitives/button'
import { useEditorState, useScoreEditorContext } from '../model/editor-context'
import { useFieldText } from '../model/use-field-text'
import { SheetField } from './SheetField'
import { VerseDialog } from './VerseDialog'

const MARKS = new Set(['-', '_'])

function VerseStep({
  label,
  disabled = false,
  pressed,
  onClick,
  children,
}: {
  label: string
  disabled?: boolean
  pressed?: boolean
  onClick: () => void
  children: ReactNode
}) {
  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={label}
      aria-pressed={pressed}
      title={label}
      disabled={disabled}
      onPointerDown={(event) => event.preventDefault()}
      onClick={onClick}
      className="rounded-control"
    >
      {children}
    </Button>
  )
}

export function LyricsField({ anchor, verse }: { anchor: HTMLElement | null; verse: number }) {
  const { t } = useTranslation('editor')
  const {
    actions: { dispatch },
    view,
  } = useScoreEditorContext()
  const draft = useEditorState((state) => state.draft)
  const caret = useEditorState((state) => state.caret)
  const layer = useEditorState((state) => state.layer)
  const voice = useEditorState((state) => state.voice)
  const line = caretLine(draft, layer, voice)
  const shown = syllableAt(draft, caret, verse, line)
  const count = verseCount(draft, line)
  const at = `${caret} ${verse}`
  const { text, setText } = useFieldText(shown, at)
  const save = (typed = text) => {
    if (sungAt(draft, caret, line) && typed.trim() !== shown)
      dispatch({ type: 'syllable', verse, text: typed })
  }
  const go = (direction: -1 | 1, typed = text) => {
    save(typed)
    const next = sungNear(draft, caret, direction, line)
    if (next !== null) dispatch({ type: 'place', tick: next, layer })
  }
  const [whole, setWhole] = useState(false)
  const translations = fullLayout(draft.layouts.score).translations
  const translated = translations.includes(verse + 1)
  const translate = () =>
    dispatch({
      type: 'layout',
      layout: {
        ...draft.layouts.score,
        translations: translated
          ? translations.filter((each) => each !== verse + 1)
          : [...translations, verse + 1].sort((a, b) => a - b),
      },
    })
  const toVerse = (next: number) => {
    save()
    view.openField({ kind: 'lyrics', verse: Math.max(0, Math.min(next, count)) })
  }
  const onKey = ({ key, shiftKey, altKey }: KeyboardEvent<HTMLInputElement>): boolean => {
    if (key === ' ' && altKey) return false
    if (key === ' ') go(shiftKey ? -1 : 1)
    else if (key === 'ArrowDown') toVerse(verse + 1)
    else if (key === 'ArrowUp') toVerse(verse - 1)
    else if (MARKS.has(key) && text.trim() !== '' && !text.endsWith('_')) go(1, text + key)
    else return false
    return true
  }
  return (
    <>
      <SheetField
        kind="lyrics"
        anchor={anchor}
        label={t('lyrics.field')}
        text={text}
        onText={setText}
        at={at}
        onGo={go}
        onKey={onKey}
        onClose={() => {
          save()
          view.openField(null)
        }}
        beside={
          <>
            <VerseStep
              label={t('lyrics.previousVerse')}
              disabled={verse === 0}
              onClick={() => toVerse(verse - 1)}
            >
              <ChevronUp aria-hidden />
            </VerseStep>
            <VerseStep
              label={t('lyrics.nextVerse')}
              disabled={verse >= count}
              onClick={() => toVerse(verse + 1)}
            >
              <ChevronDown aria-hidden />
            </VerseStep>
            <VerseStep label={t('lyrics.translation')} pressed={translated} onClick={translate}>
              <Languages aria-hidden />
            </VerseStep>
            <VerseStep
              label={t('lyrics.wholeVerse', { n: verse + 1 })}
              onClick={() => {
                save()
                setWhole(true)
              }}
            >
              <TextQuote aria-hidden />
            </VerseStep>
          </>
        }
      />
      {whole ? (
        <VerseDialog
          verse={verse}
          onClose={() => {
            setWhole(false)
            view.openField(null)
          }}
        />
      ) : null}
    </>
  )
}
