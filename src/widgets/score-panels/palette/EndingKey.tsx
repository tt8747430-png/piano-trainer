import { useShallow } from 'zustand/react/shallow'
import { useTranslation } from 'react-i18next'
import { ListOrdered } from 'lucide-react'
import {
  ENDING_TEXT_MOST,
  endingOfNumbers,
  endingTextOf,
  endingToken,
  type EndingMarks,
} from '@piano/music'
import { chosenBars, endingAt, useEditorState, useScoreEditorContext } from '@/features/edit-score'
import { KeptField } from '../layout/KeptField'
import { PopoverKey } from './palette-keys'

const NUMBERS_MOST = 20

function EndingFields({ ending }: { ending: EndingMarks }) {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const { endingText, ...numbers } = ending
  const keep = (next: EndingMarks, text: string | undefined) =>
    actions.dispatch({
      type: 'ending',
      ending: { ...next, ...(text === undefined ? {} : { endingText: text }) },
    })
  return (
    <div className="flex flex-col gap-3">
      <KeptField
        label={t('ending.times')}
        value={endingToken(ending)}
        maxLength={NUMBERS_MOST}
        required
        refusal={(typed) => (endingOfNumbers(typed) ? undefined : t('ending.wrongTimes'))}
        onKeep={(typed) => keep(endingOfNumbers(typed) ?? numbers, endingText)}
      />
      <KeptField
        label={t('ending.text')}
        value={endingText ?? ''}
        maxLength={ENDING_TEXT_MOST}
        onKeep={(typed) => keep(numbers, endingTextOf(typed))}
      />
    </div>
  )
}

export function EndingKey() {
  const { t } = useTranslation('editor')
  const ending = useEditorState(
    useShallow((state) => endingAt(state.draft, chosenBars(state).from)),
  )
  return (
    <PopoverKey
      label={t('ending.label')}
      pressed={ending.endingTo !== undefined || ending.endingText !== undefined}
      span="wide"
      face={<ListOrdered className="size-5" />}
    >
      {ending.ending === undefined ? (
        <p className="text-sm text-muted-foreground">{t('ending.choose')}</p>
      ) : (
        <EndingFields ending={ending} />
      )}
    </PopoverKey>
  )
}
