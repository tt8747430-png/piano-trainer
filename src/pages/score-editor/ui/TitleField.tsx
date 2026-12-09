import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/lib'
import { TITLE_MAX } from '@/entities/piece'
import {
  hasCredits,
  InlineText,
  LINES_HEAD,
  PageCredits,
  SheetCredits,
  SheetTitle,
  type CreditEdit,
  type TitlePlace,
} from '@/shared/ui'
import { useEditorState, useScoreEditorContext } from '../model/editor-context'

export function TitleField({ place }: { place: TitlePlace }) {
  const { t } = useTranslation('editor')
  const { meta, actions } = useScoreEditorContext()
  const credits = useEditorState((state) => state.draft.header)
  const example = meta.kind === 'example'
  const rename = (title: string) => {
    if (title) actions.dispatch({ type: 'credits', title, header: {} })
  }
  const edit: CreditEdit = (field, text) =>
    actions.dispatch({
      type: 'credits',
      title: '',
      header: field === 'both' ? { lyricist: text, composer: text } : { [field]: text },
    })
  const shown = example ? undefined : edit
  const name = example ? (
    meta.title
  ) : (
    <InlineText
      value={meta.title}
      label={t('scoreSettings.names.title')}
      max={TITLE_MAX}
      onCommit={rename}
      className="inline-block max-w-full text-balance wrap-break-word"
    />
  )
  if (place === 'across') return <SheetTitle title={meta.title} place={place} />
  return (
    <div className={cn('text-center', place === 'lines' && LINES_HEAD)}>
      <SheetTitle title={meta.title} place={place}>
        {name}
      </SheetTitle>
      {!hasCredits(credits) ? null : place === 'page' || place === 'phone' ? (
        <PageCredits credits={credits} phone={place === 'phone'} edit={shown} />
      ) : (
        <SheetCredits credits={credits} edit={shown} />
      )}
    </div>
  )
}
