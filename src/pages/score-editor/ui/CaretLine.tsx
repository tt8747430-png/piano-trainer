import { useCaretPage } from '../model/use-caret-page'
import { useTranslation } from 'react-i18next'
import { caretLine, verseCount } from '@/features/edit-score'
import { pitchClass, plainSpelling, writtenName } from '@/shared/lib/music'
import { useOctaveShift } from '@/shared/ui'
import { useLayerName } from '@/widgets/score-view'
import { caretSaid } from '../model/caret-said'
import { useEditorState, useScoreEditorContext } from '../model/editor-context'
import { useStaffHeads } from '../model/use-staff-heads'
import { useValueWord } from './use-value-word'

export function CaretLine({ shown = false }: { shown?: boolean }) {
  const { t } = useTranslation('editor')
  const { view } = useScoreEditorContext()
  const draft = useEditorState((state) => state.draft)
  const caret = useEditorState((state) => state.caret)
  const layer = useEditorState((state) => state.layer)
  const chordNote = useEditorState((state) => state.chordNote)
  const mode = useEditorState((state) => state.mode)
  const insert = useEditorState((state) => state.insert)
  const scope = useEditorState((state) => state.insertScope)
  const adding = useEditorState((state) => state.addOnDrag)
  const locked = useEditorState((state) => state.caretLocked)
  const both = useEditorState((state) => state.bothStaves)
  const grace = useEditorState((state) => state.grace)
  const voice = useEditorState((state) => state.voice)
  const waiting = useEditorState((state) => state.waiting)
  const shift = useOctaveShift()
  const said = caretSaid({ draft, caret, layer, chordNote, mode, grace, shift })
  const valueWord = useValueWord()
  const layerName = useLayerName(useStaffHeads())
  const where = (() => {
    if (said.kind === 'end') return t('caret.end')
    if (said.kind === 'noChord') return t('caret.noChord', { bar: said.bar, beat: said.beat })
    const { bar, beat, what } = said
    if (said.kind !== 'notes') return t(`caret.${said.kind}`, { bar, beat, what })
    const notes = said.value
      ? t('caret.notes', { bar, beat, what, value: valueWord(said.value) })
      : t('caret.at', { bar, beat, what })
    return said.harmony ? `${notes} · ${said.harmony}` : notes
  })()
  const { field } = view
  const part =
    field?.kind === 'chord'
      ? t('chord.symbol')
      : field?.kind === 'lyrics'
        ? `${t('lyrics.label')} · ${t('lyrics.verse', { n: Math.min(field.verse, verseCount(draft, caretLine(draft, layer, voice))) + 1 })}`
        : field?.kind === 'fingering'
          ? `${t('fingering')} · ${layerName(layer)}`
          : voice > 1 && layer !== 'chords'
            ? `${layerName(layer)} · ${t('voice.numbered', { n: voice })}`
            : layerName(layer)
  const page = useCaretPage()
  const located =
    page === null ? where : `${t('caret.page', { n: page.page, of: page.pages })} · ${where}`
  const placed = said.kind === 'end' ? located : `${part} · ${located}`
  const inserting = insert && layer !== 'chords'
  const modes = [
    ...(inserting
      ? [
          scope === 'global'
            ? t('mode.insertGlobal')
            : scope === 'player'
              ? t('mode.insertPlayer')
              : t('mode.insert'),
        ]
      : []),
    ...(said.mode ? [t(`mode.${said.mode}`)] : []),
  ]
  const told = [placed, ...modes.map((mode) => t('caret.mode', { mode }))].join(' · ')
  const split = both ? `${told} · ${t('bothStavesHint')}` : told
  const held = locked ? `${split} · ${t('caretLockedHint')}` : split
  const added = adding ? `${held} · ${t('addOnDragHint')}` : held
  const text =
    waiting.length === 0
      ? added
      : `${added} · ${t('toolbox.waiting', { pitch: waiting.map((key) => writtenName(key, plainSpelling(pitchClass(key), true), shift)).join(' ') })}`
  return (
    <p
      role="status"
      aria-live="polite"
      className={shown ? 'truncate text-sm text-muted-foreground tabular-nums' : 'sr-only'}
    >
      {text}
    </p>
  )
}
