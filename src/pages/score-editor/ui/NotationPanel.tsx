import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { selectSectionFolded, useSettings } from '@/entities/settings'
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
import { Segmented, sayUndo } from '@/shared/ui'
import {
  AccompanimentRows,
  PlayerSetup,
  SettingsPanelContext,
  type FigureChange,
} from '@/widgets/player-setup'
import { useEditorState, useScoreEditorContext } from '../model/editor-context'
import { FoldHead, NotationSections } from './EditorPalette'
import { NamesKey } from './NamesKey'

export function NotationPanel({ title, onFold }: { title: string; onFold: () => void }) {
  const { t } = useTranslation(['editor', 'player'])
  const { actions } = useScoreEditorContext()
  const book = usePatternBook()
  const locale = useLocale()
  const draft = useEditorState((state) => state.draft)
  const index = useEditorState((state) => barAt(state.draft, state.caret).index)
  const section = useEditorState((state) => barAt(state.draft, state.caret).section)
  const chorded = barsOf(draft).some((placed) => placed.bar.chords.length > 0)
  const shut = useSettings(selectSectionFolded('palette.accompaniment'))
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
      ? t('accompany.bar', { n: index + 1 })
      : scoped === 'phrase'
        ? t('accompany.phrase', { n: section + 1 })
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
    const { from, to } = scopeSpan(draft, index, scope)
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
    <SettingsPanelContext value={{ title, onFold, acts: <NamesKey /> }}>
      <PlayerSetup figures={choice} fit={fit} onFigures={write}>
        <NotationSections>
          {chorded ? (
            <section aria-label={t('accompany.title')} className="flex flex-col gap-2 pb-1">
              <FoldHead fold="palette.accompaniment" title={t('accompany.title')} />
              {shut ? null : (
                <>
                  <Segmented
                    label={t('accompany.where')}
                    value={scope}
                    options={ACCOMPANY_SCOPES.map((each) => ({ value: each, label: name(each) }))}
                    onChange={setScope}
                  />
                  <AccompanimentRows />
                </>
              )}
            </section>
          ) : null}
        </NotationSections>
      </PlayerSetup>
    </SettingsPanelContext>
  )
}
