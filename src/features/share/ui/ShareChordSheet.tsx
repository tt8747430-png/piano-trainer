import { UserRound } from 'lucide-react'
import { Link } from '@tanstack/react-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { usePiecesStoreApi } from '@/entities/piece'
import type { NetResult } from '@/shared/api/network'
import { createInTurn, shareLink, type AppPath } from '@/shared/lib'
import { useAccount } from '@/shared/lib/account'
import { useChordShare } from '@/shared/lib/chord-share'
import { say, Choice, Group, Sheet, StatusMessage, Button } from '@piano/ui'
import { setSheetAccess, shareSheet, type SharedTrack } from '../model/online-sheet'

const CHORD_PLAYER: AppPath = '/practice/chord-player'

const onlineSheetPath = (id: string) => `${CHORD_PLAYER}?link=${id}`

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
  const { t } = useTranslation(['practice', 'common'])
  return (
    <Sheet
      laptop="popover"
      width="w-108"
      open={open}
      onOpenChange={onOpenChange}
      title={t('chordPlayer.online.share')}
    >
      <ShareForm sheet={sheet} onDone={() => onOpenChange(false)} />
    </Sheet>
  )
}

function ShareForm({ sheet, onDone }: { sheet: SharedTrack; onDone: () => void }) {
  const { t } = useTranslation(['practice', 'common'])
  const port = useChordShare()
  const store = usePiecesStoreApi()
  const { account, ready } = useAccount()
  const theirs = sheet.online !== null && !sheet.online.mine
  const [inTurn] = useState(createInTurn)
  const [asked, setAsked] = useState<{ readonly access: Access } | null>(null)
  const [waiting, setWaiting] = useState(0)
  const [problem, setProblem] = useState<string | null>(null)
  const busy = waiting > 0
  const access = asked?.access ?? (sheet.online?.canEdit ? 'edit' : 'view')

  const send = async (run: () => Promise<NetResult<string>>) => {
    setWaiting((count) => count + 1)
    setProblem(null)
    const sent = await inTurn(run)
    setWaiting((count) => count - 1)
    if (sent.ok) return sent.value
    setProblem(
      t(sent.reason === 'offline' ? 'chordPlayer.online.offline' : 'chordPlayer.online.failed'),
    )
    return null
  }
  const change = async (next: Access) => {
    const latest = { access: next }
    setAsked(latest)
    if (!sheet.online && !busy) return
    const sent = await send(() => setSheetAccess(port, store, sheet.id, next === 'edit'))
    if (sent || sheet.online) setAsked((now) => (now === latest ? null : now))
  }
  const copy = async () => {
    const id =
      sheet.online?.id ?? (await send(() => shareSheet(port, store, sheet.id, access === 'edit')))
    if (!id) return
    const done = await shareLink({ title: sheet.name, path: onlineSheetPath(id) })
    if (done === 'copied') say(t('common:linkCopied'))
    if (done === 'failed') return setProblem(t('common:shareFailed'))
    onDone()
  }
  const guest = ready && !account && !theirs

  return guest ? (
    <StatusMessage
      icon={UserRound}
      title={t('chordPlayer.online.guestTitle')}
      description={t('chordPlayer.online.guestLine')}
      action={
        <Button size="large" render={<Link to="/account/sign-in" />}>
          {t('chordPlayer.online.signIn')}
        </Button>
      }
    />
  ) : (
    <div className="flex flex-col gap-6">
      {theirs ? null : (
        <Group>
          <Choice<Access>
            field
            label={t('chordPlayer.online.people')}
            value={access}
            options={[
              { value: 'view', label: t('chordPlayer.online.viewOnly') },
              { value: 'edit', label: t('chordPlayer.online.canEdit') },
            ]}
            onChange={(next) => void change(next)}
          />
        </Group>
      )}
      <div className="flex flex-col gap-2">
        {problem ? <StatusMessage look="line" title={problem} /> : null}
        <Button wide disabled={!ready} waiting={busy} onClick={() => void copy()}>
          {t('chordPlayer.online.copy')}
        </Button>
      </div>
    </div>
  )
}
