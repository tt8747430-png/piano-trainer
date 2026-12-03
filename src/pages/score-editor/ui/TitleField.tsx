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

/** The title: at the line's head across, else centred. */
const PLACED = { across: '', centred: 'text-center' } as const

/** A printed part of the score's head that opens Title and credits: a light wash on hover. */
const OPENS = 'rounded-control px-1 transition-colors duration-200 ease-out hover:bg-foreground/5'

/**
 * The title printed at the sheet's head and the credits centred under it, as the Player prints them
 * (one heading in Play and in Edit, loop 63; ADR 0114, R32-B), as Flat's: a
 * click on either opens Title and credits, the one place the title and every credit are typed.
 * Nothing is printed under it the learner did not write. A lesson's example has no credits: its
 * title is printed alone, named for its lesson.
 */
export function TitleField({ place }: { place: TitlePlace }) {
  const { t } = useTranslation('editor')
  const { meta, view } = useScoreEditorContext()
  const credits = useEditorState((state) => state.draft.header)
  const example = meta.kind === 'example'
  const open = () => view.setCredits('score')
  // A page sets the words at its left margin and the music at its right (the boards' A4PAGE, a
  // phone's page too).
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
              // The title's line alone, where the Player prints it; its 44 reach grown above it, clear of the
              // credits' reach under it.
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
          // Its reach 44 tall, grown into the room under it, never over the title's.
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
