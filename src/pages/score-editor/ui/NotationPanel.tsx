import { useLocale } from '@piano/ui/lib'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  usePatternsRepository,
  type AccompanimentChoice,
  type PatternFit,
  requirePattern,
} from '@/entities/pattern'
import {
  ACCOMPANY_SCOPES,
  barNumber,
  scopeSpan,
  type AccompanyScope,
  useEditorState,
  useScoreEditorContext,
} from '@/features/edit-score'
import { barAt, barsOf } from '@/entities/piece'
import { localText } from '@/shared/i18n'
import { beatIsDotted } from '@piano/music'
import { Choice, sayUndo } from '@piano/ui'
import {
  AccompanimentRows,
  AccompanimentSettings,
  SettingsPanelContext,
  type FigureChange,
} from '@/widgets/player-setup'

export function NotationPanel({ title, onFold }: { title: string; onFold: () => void }) {
  const { t } = useTranslation(['editor', 'player'])
  const { actions } = useScoreEditorContext()
  const patterns = usePatternsRepository()
  const locale = useLocale()
  const draft = useEditorState((state) => state.draft)
  const index = useEditorState((state) => barAt(state.draft, state.caret).index)
  const section = useEditorState((state) => barAt(state.draft, state.caret).section)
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
    simpleTime: !beatIsDotted(draft.meter),
  }
  const name = (scoped: AccompanyScope) =>
    scoped === 'bar'
      ? t('accompany.bar', { n: barNumber(draft, index) })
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
    actions.dispatch({ type: 'accompany', from, to, choice: next, patterns })
    const pattern =
      next.pattern === 'chart'
        ? t('player:fromChart')
        : localText(requirePattern(patterns, next.pattern).name, locale)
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
      <AccompanimentSettings figures={choice} fit={fit} onFigures={write}>
        {chorded ? (
          <div className="flex flex-col gap-2 pb-1">
            <Choice
              label={t('accompany.where')}
              value={scope}
              options={ACCOMPANY_SCOPES.map((each) => ({ value: each, label: name(each) }))}
              onChange={setScope}
            />
            <AccompanimentRows />
          </div>
        ) : (
          <p className="text-base text-muted-foreground">{t('player:needs.chords')}</p>
        )}
      </AccompanimentSettings>
    </SettingsPanelContext>
  )
}
