import { Fragment } from 'react'
import { usePitchName } from '@piano/ui/music'
import { useCaretPage } from '../model/use-caret-page'
import { useTranslation } from 'react-i18next'
import {
  caretLine,
  verseCount,
  useLayerName,
  caretSaid,
  chosenRange,
  selectedStaves,
  caretStaves,
  splitsHands,
  useRangePlace,
  useEditorState,
  useScoreEditorContext,
  useStaffHeads,
  useWrittenPitch,
} from '@/features/edit-score'
import { useValueWord } from '@/features/edit-score'
import { useChordRoots } from '../model/use-chord-roots'
import { midi, namedRoots } from '@piano/music'

const BETWEEN = ' · '

export function CaretLine({ shown = false }: { shown?: boolean }) {
  const { t } = useTranslation(['editor', 'music'])
  const { view } = useScoreEditorContext()
  const state = useEditorState((now) => now)
  const {
    draft,
    caret,
    layer,
    chordNote,
    mode,
    insert,
    insertScope: scope,
    addOnDrag: adding,
    caretLocked: locked,
    grace,
    voice,
    waiting,
  } = state
  const range = chosenRange(state)
  const reached = caretStaves(state)
  const rangePlace = useRangePlace()
  const nameOf = usePitchName()
  const roots = useChordRoots()
  const written = useWrittenPitch()
  const said = caretSaid({ draft, caret, layer, chordNote, mode, grace, nameOf, written })
  const valueWord = useValueWord()
  const layerName = useLayerName(useStaffHeads())
  const where = (() => {
    if (range) return `${rangePlace(range)} · ${t('music:noteRoll.notes', { count: range.count })}`
    if (said.kind === 'end') return t('caret.end')
    if (said.kind === 'noChord') return t('caret.noChord', { bar: said.bar, beat: said.beat })
    const { bar, beat } = said
    const what = layer === 'chords' ? namedRoots(said.what, roots) : said.what
    if (said.kind !== 'notes') return t(`caret.${said.kind}`, { bar, beat, what })
    const notes = said.value
      ? t('caret.notes', { bar, beat, what, value: valueWord(said.value) })
      : t('caret.at', { bar, beat, what })
    return said.harmony ? `${notes} · ${namedRoots(said.harmony, roots)}` : notes
  })()
  const { field } = view
  const part =
    field?.kind === 'chord'
      ? t('chord.symbol')
      : field?.kind === 'lyrics'
        ? `${t('lyrics.label')} · ${t('lyrics.verse', { n: Math.min(field.verse, verseCount(draft, caretLine(draft, layer, voice))) + 1 })}`
        : field?.kind === 'fingering'
          ? `${t('fingering')} · ${layerName(layer)}`
          : range
            ? selectedStaves(draft, layer, state.selection).map(layerName).join(', ')
            : reached.length > 1
              ? reached.map(layerName).join(', ')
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
          scope === 'bar'
            ? t('mode.insertBar')
            : scope === 'global'
              ? t('mode.insertGlobal')
              : scope === 'player'
                ? t('mode.insertPlayer')
                : t('mode.insert'),
        ]
      : []),
    ...(said.mode ? [t(`mode.${said.mode}`)] : []),
  ]
  const told = [placed, ...modes.map((mode) => t('caret.mode', { mode }))].join(' · ')
  const split = splitsHands(reached) ? `${told} · ${t('caretSplitHint')}` : told
  const held = locked ? `${split} · ${t('caretLockedHint')}` : split
  const added = adding ? `${held} · ${t('addOnDragHint')}` : held
  const text =
    waiting.length === 0
      ? added
      : `${added} · ${t('toolbox.waiting', { pitch: waiting.map((key) => nameOf(midi(key + written.shift))).join(' ') })}`
  return (
    <p
      role="status"
      aria-live="polite"
      className={
        shown ? 'line-clamp-2 text-sm leading-tight text-muted-foreground tabular-nums' : 'sr-only'
      }
    >
      {text.split(BETWEEN).map((part, at) => (
        <Fragment key={at}>
          {at > 0 && BETWEEN}
          <span className="inline-block max-w-full">{part}</span>
        </Fragment>
      ))}
    </p>
  )
}
