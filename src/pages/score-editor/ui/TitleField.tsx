import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/lib'
import {
  hasCredits,
  LINES_HEAD,
  PageCredits,
  SheetCredits,
  SheetTitle,
  type TitlePlace,
} from '@/shared/ui'
import { useEditorState, useScoreEditorContext } from '../model/editor-context'

const PLACED = { across: '', centred: 'text-center' } as const

const OPENS = 'rounded-control px-1 transition-colors duration-200 ease-out hover:bg-foreground/5'

export function TitleField({ place }: { place: TitlePlace }) {
  const { t } = useTranslation('editor')
  const { meta, view } = useScoreEditorContext()
  const credits = useEditorState((state) => state.draft.header)
  const example = meta.kind === 'example'
  const open = () => view.setCredits('score')
  const printed = (shown: NonNullable<typeof credits>) =>
    place === 'page' || place === 'phone' ? (
      <PageCredits credits={shown} phone={place === 'phone'} />
    ) : (
      <SheetCredits credits={shown} />
    )
  return (
    <div
      className={cn(
        PLACED[place === 'across' ? 'across' : 'centred'],
        place === 'lines' && LINES_HEAD,
      )}
    >
      <SheetTitle title={meta.title} place={place}>
        {example ? (
          meta.title
        ) : (
          <button
            type="button"
            title={t('scoreSettings.credits')}
            onClick={open}
            className={cn(
              "relative inline-flex max-w-full items-center justify-center text-balance wrap-break-word before:absolute before:inset-x-0 before:-top-5 before:bottom-0 before:content-['']",
              OPENS,
            )}
          >
            {meta.title}
          </button>
        )}
      </SheetTitle>
      {place === 'across' || !hasCredits(credits) ? null : example ? (
        printed(credits)
      ) : (
        <button
          type="button"
          title={t('scoreSettings.credits')}
          onClick={open}
          className={cn(
            "relative block w-full text-center before:absolute before:inset-x-0 before:top-0 before:-bottom-6 before:content-['']",
            OPENS,
          )}
        >
          {printed(credits)}
        </button>
      )}
    </div>
  )
}
