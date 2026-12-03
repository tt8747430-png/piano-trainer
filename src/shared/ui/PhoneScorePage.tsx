import type { ReactNode } from 'react'

/** The room a phone's page takes from the screen's width: the desk's 8 and the paper's 16, each side. */
export const PHONE_PAGE_INSET = 48
/** The most bars a line holds on a phone's page, so its staff keeps a readable size. */
export const PHONE_PAGE_MOST = 3

/**
 * A score's page on a phone held upright (the PlayerApp and Editor boards' article; Flat's phone shows
 * the page as paper on a grey desk): one page of the phone's width, 8 in from the screen's edges and 4
 * under the bar, its paper 24 in at the head, 16 at the sides and 32 at the foot, lying on the desk
 * with the page's shade; the title, the credits and the lines inside, the score's copyright centred at
 * its foot 24 under the music, the book serif at 12 in soft ink. Nothing under it but the desk's 16.
 */
export function PhoneScorePage({
  label,
  foot,
  children,
}: {
  /** What a screen reader calls the page. */
  label: string
  /** The score's copyright, printed at the page's foot. */
  foot?: string | undefined
  children: ReactNode
}) {
  return (
    <div data-slot="phone-desk" className="min-h-full bg-muted px-2 pt-1 pb-4">
      <article
        aria-label={label}
        data-slot="sheet-page"
        className="bg-card px-4 pt-6 pb-8 text-card-foreground shadow-(--elevation-page)"
      >
        {children}
        {foot ? (
          <p className="mt-6 text-center font-display text-xs text-muted-foreground">{foot}</p>
        ) : null}
      </article>
    </div>
  )
}
