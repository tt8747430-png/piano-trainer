import { PaletteAt } from './PaletteAt'
import { MusicSign } from '@piano/ui/music'
import { useTranslation } from 'react-i18next'
import { takesMark, useEditorState, useScoreEditorContext } from '@/features/edit-score'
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
import { SMUFL, type SmuflName } from '@piano/ui/smufl'
import { CommandKeys, KeyGrid, KeyGroup, PaletteKey, TermKey } from './palette-keys'

const TEXT_GROUPS = EXPRESSION_GROUP_IDS.filter(
  (group) => group !== 'tempo' && group !== 'function' && group !== 'conductor',
)

const isSmuflName = (name: string): name is SmuflName => Object.hasOwn(SMUFL, name)

export function ExpressionKeys({ expressions }: { expressions: readonly Expression[] }) {
  const { t } = useTranslation('editor')
  const locale = useLocale()
  const taken = useEditorState((state) =>
    expressions.every((expression) => takesMark(state, { kind: 'expression', expression })),
  )
  const reason = taken ? undefined : t('reason.chooseNote')
  const { actions } = useScoreEditorContext()
  return expressions.map((expression) => {
    const glyph = expressionGlyph(expression)
    const add = () => actions.dispatch({ type: 'mark', mark: { kind: 'expression', expression } })
    return glyph && isSmuflName(glyph) ? (
      <PaletteKey
        key={expression}
        label={expressionName(expression, locale)}
        description={expressionMeaning(expression, locale)}
        reason={reason}
        onClick={add}
      >
        <MusicSign sign={glyph} em={28} />
      </PaletteKey>
    ) : (
      <TermKey
        key={expression}
        label={expressionName(expression, locale)}
        term={expressionWords(expression)}
        meaning={expressionMeaning(expression, locale)}
        upright={isUprightExpression(expression)}
        reason={reason}
        onClick={add}
      />
    )
  })
}

export function SymbolKeys() {
  const { t } = useTranslation('editor')
  return (
    <>
      <KeyGroup fold="comments/conductor" title={t('palette.groups.conductor')}>
        <ExpressionKeys expressions={expressionsIn('conductor')} />
      </KeyGroup>
      <KeyGroup fold="comments/function" title={t('palette.groups.function')}>
        <ExpressionKeys expressions={expressionsIn('function')} />
      </KeyGroup>
    </>
  )
}

export function TextKeys() {
  const { t } = useTranslation('editor')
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
          {TEXT_GROUPS.map((group) => (
            <ExpressionKeys key={group} expressions={expressionsIn(group)} />
          ))}
        </KeyGrid>
      </PaletteAt>
    </>
  )
}
