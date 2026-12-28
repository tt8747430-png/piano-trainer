import { UserRound } from 'lucide-react'
import { Link } from '@tanstack/react-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { usePiecesStoreApi } from '@/entities/piece'
import { shareLink } from '@/shared/lib'
import { useAccount } from '@/shared/lib/account'
import { useChordShare } from '@/shared/lib/chord-share'
import { ButtonLink, Problem, say, Choice, Sheet, SheetContent, StatusMessage } from '@piano/ui'
import { Button } from '@piano/ui/primitives/button'
import { setSheetAccess, shareSheet, type SharedTrack } from '../model/online-sheet'
import { onlineSheetPath } from '../model/online-sheet-path'

type Access = 'view' | 'edit'

export function ShareChordSheet({
  open,
  onOpenChange,
  sheet,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  sheet: SharedTrack
}) {
  return (
    <Sheet laptop="popover" width="w-115" open={open} onOpenChange={onOpenChange}>
      {open ? <ShareForm sheet={sheet} onDone={() => onOpenChange(false)} /> : null}
    </Sheet>
  )
}

function ShareForm({ sheet, onDone }: { sheet: SharedTrack; onDone: () => void }) {
  const { t } = useTranslation('practice')
  const port = useChordShare()
  const store = usePiecesStoreApi()
  const { account, ready } = useAccount()
  const theirs = sheet.online !== null && !sheet.online.mine
  const [access, setAccess] = useState<Access>(sheet.online?.canEdit ? 'edit' : 'view')
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)

  const share = async (chosen: Access) => {
    setBusy(true)
    setProblem(null)
    const shared = sheet.online
      ? await setSheetAccess(port, store, sheet.id, chosen === 'edit')
      : await shareSheet(port, store, sheet.id, chosen === 'edit')
    setBusy(false)
    if (!shared.ok) {
      setProblem(
        t(shared.reason === 'offline' ? 'chordPlayer.online.offline' : 'chordPlayer.online.failed'),
      )
      return null
    }
    return shared.value
  }
  const copy = async () => {
    const id = sheet.online?.id ?? (await share(access))
    if (!id) return
    const done = await shareLink({ title: sheet.name, path: onlineSheetPath(id) })
    if (done === 'copied') say(t('chordPlayer.shared'))
    if (done === 'failed') return setProblem(t('chordPlayer.shareFailed'))
    onDone()
  }
  const guest = ready && !account && !theirs

  return (
    <SheetContent title={t('chordPlayer.online.share')}>
      {guest ? (
        <StatusMessage
          icon={UserRound}
          title={t('chordPlayer.online.guestTitle')}
          description={t('chordPlayer.online.guestLine')}
          action={
            <ButtonLink size="lg" render={<Link to="/account/sign-in" />}>
              {t('chordPlayer.online.signIn')}
            </ButtonLink>
          }
        />
      ) : (
        <div className="flex flex-col gap-6">
          {theirs ? null : (
            <section aria-label={t('chordPlayer.online.people')} className="flex flex-col gap-2">
              <h3 className="font-sans text-subhead/[normal] font-semibold">
                {t('chordPlayer.online.people')}
              </h3>
              <Choice<Access>
                label={t('chordPlayer.online.people')}
                value={access}
                options={[
                  { value: 'view', label: t('chordPlayer.online.viewOnly') },
                  { value: 'edit', label: t('chordPlayer.online.canEdit') },
                ]}
                onChange={(next) => {
                  setAccess(next)
                  if (sheet.online) void share(next)
                }}
              />
            </section>
          )}
          <div className="flex flex-col gap-2">
            {problem ? <Problem>{problem}</Problem> : null}
            <Button
              size="lg"
              className="w-full"
              disabled={busy || !ready}
              onClick={() => void copy()}
            >
              {t('chordPlayer.online.copy')}
            </Button>
          </div>
        </div>
      )}
    </SheetContent>
  )
}
