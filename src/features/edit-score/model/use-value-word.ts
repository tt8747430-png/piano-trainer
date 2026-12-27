import { isOneOf } from '@piano/ui/lib'
import { useTranslation } from 'react-i18next'
import {
  isUsualTuplet,
  TUPLET_COUNTS,
  type Duration,
  type TupletCount,
} from '@piano/music/notation'
import { useEditorState } from './editor-context'
import { TUPLET_WORDS } from './values'
import { VALUE_WORDS } from './value-words'

const isTupletCount = isOneOf<TupletCount>(TUPLET_COUNTS)

export function useValueWord(): (duration: Duration) => string {
  const { t } = useTranslation('editor')
  const meter = useEditorState((state) => state.draft.meter)
  return ({ value, dots, tuplet }) => {
    const word = t(`caret.values.${VALUE_WORDS[value]}`)
    const dotted =
      dots === 1
        ? t('caret.dotted', { value: word })
        : dots === 2
          ? t('caret.doubleDotted', { value: word })
          : dots === 3
            ? t('caret.tripleDotted', { value: word })
            : dots === 4
              ? t('caret.quadrupleDotted', { value: word })
              : word
    if (!tuplet || !isTupletCount(tuplet.num)) return dotted
    const named = { value: dotted, tuplet: t(`caret.tuplets.${TUPLET_WORDS[tuplet.num]}`) }
    return isUsualTuplet(tuplet, meter)
      ? t('caret.tuplet', named)
      : t('caret.ratioTuplet', { ...named, num: tuplet.num, numbase: tuplet.numbase })
  }
}
