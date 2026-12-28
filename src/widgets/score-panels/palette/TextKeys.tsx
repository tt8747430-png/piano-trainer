import { PaletteAt } from './PaletteAt'
import { MusicSign } from '@piano/ui/music'
import { useTranslation } from 'react-i18next'
import { useScoreEditorContext } from '@/features/edit-score'
import {
  EXPRESSION_GROUP_IDS,
  expressionsIn,
  isUprightExpression,
  expressionGlyph,
  expressionMeaning,
  expressionName,
  expressionWords,
  type Expression,
} from '@piano/music'
import { useLocale } from '@piano/ui/lib'
import { ToolsPaused } from '@piano/ui'
import { SMUFL, type SmuflName } from '@piano/ui/smufl'
import { useNotesChosen } from './use-notes-chosen'
import { CommandKeys, KeyGrid, PaletteKey, FoldingPaletteGroup, TermKey } from './palette-keys'

const TEXT_GROUPS = EXPRESSION_GROUP_IDS.filter(
  (group) => group !== 'tempo' && group !== 'function' && group !== 'conductor',
)

const isSmuflName = (name: string): name is SmuflName => Object.hasOwn(SMUFL, name)

export function ExpressionKeys({ expressions }: { expressions: readonly Expression[] }) {
  const locale = useLocale()
  const { actions } = useScoreEditorContext()
  return expressions.map((expression) => {
    const glyph = expressionGlyph(expression)
    const add = () => actions.dispatch({ type: 'mark', mark: { kind: 'expression', expression } })
    return glyph && isSmuflName(glyph) ? (
      <PaletteKey
        key={expression}
        label={expressionName(expression, locale)}
        description={expressionMeaning(expression, locale)}
        onClick={add}
      >
        <MusicSign sign={glyph} em={16} />
      </PaletteKey>
    ) : (
      <TermKey
        key={expression}
        label={expressionName(expression, locale)}
        term={expressionWords(expression)}
        meaning={expressionMeaning(expression, locale)}
        upright={isUprightExpression(expression)}
        onClick={add}
      />
    )
  })
}

export function SymbolKeys() {
  const { t } = useTranslation('editor')
  const chosen = useNotesChosen()
  return (
    <ToolsPaused value={chosen ? null : t('reason.chooseNote')}>
      <FoldingPaletteGroup fold="comments/conductor" title={t('palette.groups.conductor')}>
        <KeyGrid>
          <ExpressionKeys expressions={expressionsIn('conductor')} />
        </KeyGrid>
      </FoldingPaletteGroup>
      <FoldingPaletteGroup fold="comments/function" title={t('palette.groups.function')}>
        <KeyGrid>
          <ExpressionKeys expressions={expressionsIn('function')} />
        </KeyGrid>
      </FoldingPaletteGroup>
    </ToolsPaused>
  )
}

export function TextKeys() {
  const { t } = useTranslation('editor')
  const chosen = useNotesChosen()
  return (
    <>
      <KeyGrid>
        <CommandKeys
          commands={[
            'score/field-lyrics',
            'score/field-chord',
            'score/rename-chord',
            'score/chord-brackets',
            'score/hide-chord',
            'score/answer',
            'score/numeral',
            'score/nashville',
            'score/field-text',
            'score/text-box',
            'score/bold',
            'score/italic',
            'score/underline',
            'score/strikethrough',
            'score/text-erase',
            'score/text-below',
            'score/text-system',
            'score/field-figures',
            'score/rehearsal-mark',
          ]}
        />
      </KeyGrid>
      <PaletteAt columns="words">
        <KeyGrid label={t('palette.groups.words')}>
          <ToolsPaused value={chosen ? null : t('reason.chooseNote')}>
            {TEXT_GROUPS.map((group) => (
              <ExpressionKeys key={group} expressions={expressionsIn(group)} />
            ))}
          </ToolsPaused>
        </KeyGrid>
      </PaletteAt>
    </>
  )
}
