import { X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { BUILT_IN_PATTERNS } from '@/entities/pattern'
import { useSectionHeading, useStaffNames, type ChartPiece, type Moment } from '@/entities/piece'
import { arrangePiece, ownChoice } from '@/features/practice'
import { clockSaid, cn, LAPTOP, momentSaid, useMediaQuery } from '@/shared/lib'
import { Dialog, DialogContent, DialogTitle } from '@/shared/ui/primitives/dialog'
import { SheetMusic } from './SheetMusic'

/** The page a moment shows: as printed, its chords and words. */
const PAGE_VIEW = { layout: 'page', chordNames: true, lyrics: true, hidden: [] } as const

/** When a moment was saved, as the boards' HISTVIEW says it: today's by its time, else the date. */
export function useMomentSaid(): (at: number, inline?: boolean) => string {
  const { t, i18n } = useTranslation('player')
  return (at, inline = false) => {
    const then = new Date(at)
    const today = new Date()
    if (then.toDateString() !== today.toDateString()) return momentSaid(at, i18n.language)
    const time = clockSaid(at, i18n.language)
    return t(inline ? 'history.todayInline' : 'history.today', { time })
  }
}

/** A moment's changes as chips: its notes in and out, or what made it. */
function useChanges(): (moment: Moment) => string[] {
  const { t } = useTranslation('player')
  const said = useMomentSaid()
  return (moment) => {
    if (moment.created) return [t('history.created')]
    if (moment.restored !== undefined)
      return [t('history.restored', { when: said(moment.restored, true) })]
    return [
      ...(moment.added > 0 ? [t('history.added', { count: moment.added })] : []),
      ...(moment.removed > 0 ? [t('history.removed', { count: moment.removed })] : []),
      ...(moment.added === 0 && moment.removed === 0 ? [t('history.changed')] : []),
    ]
  }
}

/**
 * Version history (Flat's Document History; the boards' HISTVIEW): the whole screen over the song,
 * its band (Close version history, the moment's time, Restore this version while an older one is
 * chosen), the moment's page as it printed at 1.5 with the bars it changed in honey, and at its right
 * the saved moments, newest first, the newest Current. On a phone the moments alone, Restore at the
 * foot. Restore brings the moment back at once, with Undo in its toast (`onRestore`).
 */
export function VersionHistory({
  open,
  onOpenChange,
  title,
  moments,
  onRestore,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  moments: readonly Moment[]
  onRestore: (moment: Moment) => void
}) {
  const { t } = useTranslation('player')
  const laptop = useMediaQuery(LAPTOP)
  const said = useMomentSaid()
  const changes = useChanges()
  const [chosenAt, setChosenAt] = useState<number | null>(null)
  const chosen = moments.find((moment) => moment.at === chosenAt) ?? moments[0]
  const old = chosen !== undefined && chosen !== moments[0]
  const restore = old ? (
    <button
      type="button"
      onClick={() => onRestore(chosen)}
      className="h-10 shrink-0 cursor-pointer rounded-pill bg-primary px-4 text-[0.9375rem] font-semibold text-primary-foreground transition-colors duration-150 ease-out hover:bg-primary/90"
    >
      {t('history.restore')}
    </button>
  ) : null
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) setChosenAt(null)
        onOpenChange(next)
      }}
    >
      <DialogContent
        showCloseButton={false}
        aria-describedby={undefined}
        className="inset-0 top-0 left-0 flex h-dvh w-full max-w-none translate-x-0 translate-y-0 flex-col gap-0 rounded-none bg-background p-0 pt-[env(safe-area-inset-top)] text-base text-foreground shadow-none sm:max-w-none"
      >
        <header className="flex h-16 shrink-0 items-center gap-3 bg-band pr-4 pl-3 text-on-band">
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            title={`${t('history.close')} · Esc`}
            className="flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-pill bg-on-band pr-4 pl-3 text-[0.9375rem] font-semibold text-band"
          >
            <X aria-hidden className="size-4.5" strokeWidth={2} />
            {laptop ? t('history.close') : t('history.title')}
          </button>
          <DialogTitle className="ml-1 truncate font-sans text-lg/5 font-semibold">
            {chosen ? said(chosen.at) : t('history.title')}
          </DialogTitle>
          <span className="flex-1" />
          {laptop ? restore : null}
        </header>
        <div className="flex min-h-0 flex-1">
          {laptop && chosen ? (
            <main className="flex min-w-0 flex-1 justify-center overflow-y-auto bg-muted pt-6 pb-12">
              <MomentPage title={title} moment={chosen} />
            </main>
          ) : null}
          <aside
            aria-label={t('history.title')}
            className={cn(
              'flex flex-col bg-card',
              laptop ? 'w-88 shrink-0 shadow-[inset_1px_0_0_var(--color-border)]' : 'flex-1',
            )}
          >
            <h2 className="flex h-16 shrink-0 items-center px-4 font-sans text-lg font-semibold shadow-[inset_0_-1px_0_var(--color-border)]">
              {t('history.title')}
            </h2>
            <div
              role="listbox"
              aria-label={t('history.moments')}
              className="min-h-0 flex-1 overflow-y-auto overscroll-contain"
            >
              {moments.map((moment, place) => {
                const on = moment === chosen
                return (
                  <button
                    key={moment.at}
                    type="button"
                    role="option"
                    aria-selected={on}
                    onClick={() => setChosenAt(moment.at)}
                    className={cn(
                      'flex w-full cursor-pointer flex-col gap-1.5 border-b border-border px-4 py-3 text-left transition-colors duration-150 ease-out',
                      on ? 'bg-chosen-honey' : 'hover:bg-muted',
                    )}
                  >
                    <span className="flex items-baseline gap-2">
                      <span className="flex-1 text-[0.9375rem] font-semibold">
                        {said(moment.at)}
                      </span>
                      {place === 0 ? (
                        <span className="text-[0.8125rem] text-muted-foreground">
                          {t('history.current')}
                        </span>
                      ) : null}
                    </span>
                    <span className="flex flex-wrap gap-1">
                      {changes(moment).map((change) => (
                        <span
                          key={change}
                          className="flex h-6 items-center rounded-pill bg-muted px-2 text-[0.8125rem] tabular-nums"
                        >
                          {change}
                        </span>
                      ))}
                    </span>
                  </button>
                )
              })}
            </div>
            {!laptop && restore ? (
              <div className="flex shrink-0 justify-center px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
                {restore}
              </div>
            ) : null}
          </aside>
        </div>
      </DialogContent>
    </Dialog>
  )
}

/** A moment's music on its A4 page at 1.5, the bars it changed in honey. */
function MomentPage({ title, moment }: { title: string; moment: Moment }) {
  const named = useSectionHeading()
  const staffNames = useStaffNames(moment.music.staves ?? [])
  const performance = useMemo(() => {
    const piece: ChartPiece = { id: 'moment', kind: 'song', title, ...moment.music }
    return arrangePiece(piece, { ...ownChoice(piece), tune: true }, BUILT_IN_PATTERNS)
  }, [moment, title])
  const headings = useMemo(
    () => moment.music.sections.map((section) => named(section)),
    [moment, named],
  )
  return (
    <div className="h-full w-full">
      <SheetMusic
        view={PAGE_VIEW}
        title={moment.music.title ?? title}
        credits={moment.music.header}
        layout={moment.music.layout}
        piano={!moment.music.leadSheet}
        staffNames={staffNames}
        performance={performance}
        headings={headings}
        current={0}
        cursor={false}
        fingers={false}
        names={false}
        positions={false}
        muted={undefined}
        loop={null}
        washed={moment.bars}
        onJump={() => {}}
        onLoopChange={() => {}}
      />
    </div>
  )
}
