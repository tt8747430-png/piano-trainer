import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { usePatternBook, type AccompanimentChoice, type PatternFit } from '@/entities/pattern'
import {
  ACCOMPANY_SCOPES,
  barAt,
  barsOf,
  scopeSpan,
  type AccompanyScope,
} from '@/features/score-editor'
import { localText, useLocale } from '@/shared/i18n'
import { isCompound } from '@/shared/lib/music'
import { MenuSection, Segmented, sayUndo } from '@/shared/ui'
import {
  PatternCard,
  PlayerSetup,
  SettingsPanelContext,
  type FigureChange,
} from '@/widgets/player-setup'
import { useEditorState, useScoreEditorContext } from '../model/editor-context'
import { NotationSections } from './EditorPalette'

/**
 * The laptop's Notation panel (R74, EditorLaptop's `PANEL_NOT`): Accompaniment first, where the song
 * has chords, then the palette's sections. The accompaniment is the Player's own control (ruling 213:
 * "they should be like the players ones"): where it is written (the caret's bar, its phrase, the
 * whole song), then the pattern, each hand's figure and the first chord's inversion and voicing; a
 * pick writes it into those bars at once, with Undo in its toast. Its Pattern and figure lists open
 * in the panel's place with Back, as the Player's.
 */
export function NotationPanel({ title, onFold }: { title: string; onFold: () => void }) {
  const { t } = useTranslation(['editor', 'player'])
  const { actions } = useScoreEditorContext()
  const book = usePatternBook()
  const locale = useLocale()
  const draft = useEditorState((state) => state.draft)
  const at = useEditorState((state) => barAt(state.draft, state.caret))
  const chorded = barsOf(draft).some((placed) => placed.bar.chords.length > 0)
  const [scope, setScope] = useState<AccompanyScope>('bar')
  const [choice, setChoice] = useState<AccompanimentChoice>({
    pattern: draft.pattern,
    rh: null,
    lh: null,
    inversion: null,
    nearest: true,
  })
  const fit: PatternFit = {
    methodCodes: false,
    tune: draft.staves.length > 0,
    key: true,
    simpleTime: !isCompound(draft.meter),
  }
  const name = (scoped: AccompanyScope) =>
    scoped === 'bar'
      ? t('accompany.bar', { n: at.index + 1 })
      : scoped === 'phrase'
        ? t('accompany.phrase', { n: at.section + 1 })
        : t('accompany.song')
  const write = (change: FigureChange) => {
    const next: AccompanimentChoice = {
      pattern: 'pattern' in change ? (change.pattern ?? draft.pattern) : choice.pattern,
      rh: 'rh' in change ? (change.rh ?? null) : choice.rh,
      lh: 'lh' in change ? (change.lh ?? null) : choice.lh,
      inversion: 'inversion' in change ? (change.inversion ?? null) : choice.inversion,
      nearest: 'nearest' in change ? change.nearest !== false : choice.nearest,
    }
    setChoice(next)
    const { from, to } = scopeSpan(draft, at.index, scope)
    actions.dispatch({ type: 'accompany', from, to, choice: next, book })
    const pattern =
      next.pattern === 'chart'
        ? t('player:fromChart')
        : localText(book.require(next.pattern).name, locale)
    sayUndo(
      t('accompany.written', {
        pattern,
        where: scope === 'song' ? t('accompany.wholeSong') : name(scope).toLowerCase(),
      }),
      () => actions.dispatch({ type: 'undo' }),
    )
  }
  return (
    <SettingsPanelContext value={{ title, onFold }}>
      <PlayerSetup figures={choice} fit={fit} onFigures={write}>
        {chorded ? (
          <MenuSection title={t('accompany.title')} className="gap-4">
            <Segmented
              label={t('accompany.where')}
              value={scope}
              options={ACCOMPANY_SCOPES.map((each) => ({ value: each, label: name(each) }))}
              onChange={setScope}
            />
            <PatternCard headed={false} />
          </MenuSection>
        ) : null}
        <NotationSections />
      </PlayerSetup>
    </SettingsPanelContext>
  )
}
