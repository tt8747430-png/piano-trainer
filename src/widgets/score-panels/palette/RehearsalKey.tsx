import { useTranslation } from 'react-i18next'
import { ListStart } from 'lucide-react'
import { REHEARSAL_COUNTS, rehearsalPlaceOf, rehearsalText, type RehearsalMark } from '@piano/music'
import { Picker } from '@piano/ui'
import {
  chosenBars,
  rehearsalAt,
  useEditorState,
  useScoreEditorContext,
} from '@/features/edit-score'
import { KeptField } from '../layout/KeptField'
import { PopoverKey } from './palette-keys'

const PLACE_MOST = 3

function RehearsalFields({ mark: { count, from } }: { mark: RehearsalMark }) {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const keep = (mark: RehearsalMark) => actions.dispatch({ type: 'rehearsalMark', mark })
  const placeIn = (typed: string) => {
    const place = rehearsalPlaceOf(typed)
    return place?.count === count ? place : null
  }
  return (
    <div className="flex flex-col gap-3">
      <Picker
        label={t('rehearsal.count')}
        value={count}
        options={REHEARSAL_COUNTS.map((each) => ({
          value: each,
          label: t(`rehearsal.counts.${each}`),
        }))}
        onChange={(next) => keep({ count: next })}
      />
      {count === 'bars' ? null : (
        <KeptField
          key={count}
          label={t(`rehearsal.from.${count}`)}
          value={from === undefined ? '' : rehearsalText(count, from)}
          maxLength={PLACE_MOST}
          refusal={(typed) => (placeIn(typed) ? undefined : t(`rehearsal.wrongPlace.${count}`))}
          onKeep={(typed) => keep(placeIn(typed) ?? { count })}
        />
      )}
    </div>
  )
}

export function RehearsalKey() {
  const { t } = useTranslation('editor')
  const mark = useEditorState((state) => rehearsalAt(state.draft, chosenBars(state).from))
  return (
    <PopoverKey
      label={t('rehearsal.label')}
      pressed={mark !== undefined && (mark.count !== 'letters' || mark.from !== undefined)}
      face={<ListStart className="size-5" />}
    >
      {mark === undefined ? (
        <p className="text-sm text-muted-foreground">{t('rehearsal.choose')}</p>
      ) : (
        <RehearsalFields mark={mark} />
      )}
    </PopoverKey>
  )
}
