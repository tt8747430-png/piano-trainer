import { keepFocus } from '@piano/ui/lib'
import { Button, ElisionIcon } from '@piano/ui'
import { ChevronDown, ChevronUp, Italic, Languages, TextQuote } from 'lucide-react'
import { useState, type KeyboardEvent } from 'react'
import { useTranslation } from 'react-i18next'
import {
  caretLine,
  isChorus,
  sungAt,
  sungNear,
  syllableAt,
  verseCount,
  openFormat,
  openLook,
  useEditorState,
  useEditorActions,
  useEditorStore,
  useScoreEditorContext,
} from '@/features/edit-score'
import { ELISION } from '@piano/music'
import { useFieldText } from '../model/use-field-text'
import { typedStops } from '../model/typed-stops'
import { useWriteOnLeave } from '../model/use-write-on-leave'
import { SheetField } from './SheetField'
import { VerseDialog } from './VerseDialog'

const STOPS = ' -_'

export function LyricsField({ anchor, verse }: { anchor: HTMLElement | null; verse: number }) {
  const { t } = useTranslation('editor')
  const { dispatch } = useEditorActions()
  const store = useEditorStore()
  const { view } = useScoreEditorContext()
  const draft = useEditorState((state) => state.draft)
  const caret = useEditorState((state) => state.caret)
  const layer = useEditorState((state) => state.layer)
  const voice = useEditorState((state) => state.voice)
  const line = caretLine(draft, layer, voice)
  const shown = syllableAt(draft, caret, verse, line)
  const count = verseCount(draft, line)
  const at = `${caret} ${verse}`
  const { text, setText } = useFieldText(shown, at)
  const placeNow = () => {
    const { draft: written, caret: tick } = store.getState()
    return { at: `${tick} ${verse}`, shown: syllableAt(written, tick, verse, line) }
  }
  const save = (typed = text) => {
    const { draft: written, caret: tick } = store.getState()
    if (sungAt(written, tick, line) && typed.trim() !== placeNow().shown)
      dispatch({ type: 'syllable', verse, text: typed })
  }
  const go = (direction: -1 | 1, typed = text) => {
    save(typed)
    const { draft: written, caret: tick } = store.getState()
    const next = sungNear(written, tick, direction, line)
    if (next !== null) dispatch({ type: 'place', tick: next, layer })
  }
  const closing = useWriteOnLeave(() => {
    if (placeNow().at === at) save()
  })
  const close = () => {
    save()
    closing()
    view.openField(null)
  }
  const [whole, setWhole] = useState(false)
  const translations = useEditorState((state) => openLook(state).translations)
  const translated = translations.includes(verse + 1)
  const translate = () =>
    dispatch({
      type: 'layout',
      layout: {
        ...openFormat(store.getState()),
        translations: translated
          ? translations.filter((each) => each !== verse + 1)
          : [...translations, verse + 1].sort((a, b) => a - b),
      },
    })
  const toVerse = (next: number) => {
    save()
    view.openField({ kind: 'lyrics', verse: Math.max(0, Math.min(next, count)) })
  }
  const stopAt = (stop: string, typed: string): boolean => {
    const word = typed.trim()
    if (stop === ' ' || (stop === '-' && (word === '' || word.endsWith('-')))) go(1, typed)
    else if (word.endsWith('_')) return false
    else go(1, `${word}${stop}`)
    return true
  }
  const onText = (next: string) => {
    const typed = typedStops(text, next, STOPS)
    if (!typed) {
      setText(next)
      return
    }
    for (const { text: word, stop } of typed.entries) {
      const from = store.getState().caret
      if (!stopAt(stop, word)) {
        setText(next)
        return
      }
      if (store.getState().caret === from) return
    }
    if (typed.rest !== '') setText(typed.rest, placeNow())
  }
  const onKey = ({ key, shiftKey, altKey }: KeyboardEvent): boolean => {
    if (key === ' ' && altKey) return false
    if (key === ' ' && shiftKey) go(-1)
    else if (key === 'ArrowDown') toVerse(verse + 1)
    else if (key === 'ArrowUp') toVerse(verse - 1)
    else if (key.length === 1 && STOPS.includes(key)) return stopAt(key, text)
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
        onText={onText}
        at={at}
        onGo={go}
        onKey={onKey}
        onClose={close}
        beside={
          <>
            <Button
              tone="ghost"
              icon={ChevronUp}
              label={t('lyrics.previousVerse')}
              disabled={verse === 0}
              onClick={() => toVerse(verse - 1)}
              onMouseDown={keepFocus}
            />
            <Button
              tone="ghost"
              icon={ChevronDown}
              label={t('lyrics.nextVerse')}
              disabled={verse >= count}
              onClick={() => toVerse(verse + 1)}
              onMouseDown={keepFocus}
            />
            <Button
              tone="ghost"
              icon={ElisionIcon}
              label={t('lyrics.elision')}
              reason={text.trim() === '' ? t('reason.noSyllable') : undefined}
              onClick={() => setText(`${text.replace(/[-_‿]+$/, '')}${ELISION}`)}
              onMouseDown={keepFocus}
            />
            <Button
              tone="ghost"
              icon={Italic}
              label={t('lyrics.chorus')}
              pressed={isChorus(sungAt(draft, caret, line)?.lyrics, verse)}
              reason={text.trim() === '' ? t('reason.noSyllable') : undefined}
              onClick={() => {
                save()
                dispatch({ type: 'chorus', verse })
              }}
              onMouseDown={keepFocus}
            />
            <Button
              tone="ghost"
              icon={Languages}
              label={t('lyrics.translation')}
              pressed={translated}
              onClick={translate}
              onMouseDown={keepFocus}
            />
            <Button
              tone="ghost"
              icon={TextQuote}
              label={t('lyrics.wholeVerse', { n: verse + 1 })}
              onClick={() => {
                save()
                setWhole(true)
              }}
              onMouseDown={keepFocus}
            />
          </>
        }
      />
      {whole ? (
        <VerseDialog
          verse={verse}
          onClose={() => {
            setWhole(false)
            closing()
            view.openField(null)
          }}
        />
      ) : null}
    </>
  )
}
