import { Badge, Button, Listbox } from '@piano/ui'
import { X } from 'lucide-react'
import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { Moment, SharedSong } from '@/entities/piece'
import { cn, LAPTOP, useMediaQuery } from '@piano/ui/lib'
import { useMomentSaid } from '../model/use-moment-said'
import { Dialog, DialogContent, DialogTitle } from '@piano/ui/primitives/dialog'
import { PlayableScore } from './PlayableScore'
import { PAGE_VIEW, useSongSheet } from './use-song-sheet'

const STILL = () => undefined

function OldPage({ title, music, changed }: SharedSong & { changed: readonly number[] }) {
  const { sheet } = useSongSheet({ title, music })
  return (
    <PlayableScore
      {...sheet}
      view={PAGE_VIEW}
      current={0}
      cursor={false}
      washed={changed}
      onJump={STILL}
    />
  )
}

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
  const { t } = useTranslation(['player', 'common'])
  const laptop = useMediaQuery(LAPTOP)
  const said = useMomentSaid()
  const changes = useChanges()
  const [chosenAt, setChosenAt] = useState<number | null>(null)
  const chosen = moments.find((moment) => moment.at === chosenAt) ?? moments[0]
  const page = useRef<HTMLDivElement>(null)
  const old = chosen !== undefined && chosen !== moments[0]
  const restore = old ? (
    <Button onClick={() => onRestore(chosen)}>{t('history.restore')}</Button>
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
        ref={page}
        initialFocus={page}
        showCloseButton={false}
        aria-describedby={undefined}
        fillsScreen
        className="bg-background"
      >
        <header className="flex h-16 shrink-0 items-center gap-3 bg-card pr-4 pl-3 line-b">
          <Button
            tone="outline"
            icon={X}
            title={t('common:shortcutTip', { label: t('history.close'), keys: 'Esc' })}
            onClick={() => onOpenChange(false)}
          >
            {laptop ? t('history.close') : t('history.title')}
          </Button>
          <DialogTitle className="ml-1 truncate text-lg/5 font-semibold">
            {chosen ? said(chosen.at) : t('history.title')}
          </DialogTitle>
          <span className="flex-1" />
          {laptop ? restore : null}
        </header>
        <div className="flex min-h-0 flex-1">
          {laptop && chosen?.music ? (
            <main className="min-w-0 flex-1 overflow-hidden bg-muted">
              <OldPage title={title} music={chosen.music} changed={chosen.bars} />
            </main>
          ) : null}
          <aside
            aria-label={t('history.title')}
            className={cn('flex flex-col bg-card', laptop ? 'w-88 shrink-0 line-s' : 'flex-1')}
          >
            <h2 className="part-title flex h-16 shrink-0 items-center px-4 line-b">
              {t('history.title')}
            </h2>
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-2">
              <Listbox
                label={t('history.moments')}
                groups={[
                  {
                    options: moments.map((moment, place) => ({
                      key: `${moment.at}`,
                      selected: moment === chosen,
                      onChoose: () => setChosenAt(moment.at),
                      content: (
                        <span className="flex min-w-0 flex-1 flex-col gap-1.5">
                          <span className="flex items-baseline gap-2">
                            <span className="flex-1 text-sm font-semibold">{said(moment.at)}</span>
                            {place === 0 ? (
                              <span className="text-sm text-muted-foreground">
                                {t('history.current')}
                              </span>
                            ) : null}
                          </span>
                          <span className="flex flex-wrap gap-1">
                            {changes(moment).map((change) => (
                              <Badge key={change}>{change}</Badge>
                            ))}
                          </span>
                        </span>
                      ),
                    })),
                  },
                ]}
              />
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
