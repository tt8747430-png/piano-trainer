import { useEffect, useState } from 'react'
import { useRegisterSW } from 'virtual:pwa-register/react'
import { onNewerSave } from '@/shared/lib'
import { useAppUpdate } from '@/shared/lib/app-update'
import { checkOnReturn } from './check-on-return'
import { lookFor } from './look-for'
import { reloadNewest } from './reload-newest'
import { UpdateNotice } from './UpdateNotice'

export function UpdatePrompt({
  offer,
  reload = () => window.location.reload(),
}: {
  offer: boolean
  reload?: () => void
}) {
  const [reloadDue, setReloadDue] = useState(false)
  const [later, setLater] = useState(false)
  const { status, update } = useAppUpdate()
  const {
    needRefresh: [needRefresh],
  } = useRegisterSW({
    immediate: false,
    onRegisteredSW: (_url, registration) => {
      if (!registration) return
      checkOnReturn(registration)
      update.connect({
        look: () =>
          lookFor(registration, {
            onInstalled: () => update.found(),
            onLost: () => update.lost(),
          }),
        install: () => void reloadNewest(navigator.serviceWorker, () => setReloadDue(true)),
      })
    },
    onNeedReload: () => setReloadDue(true),
  })

  useEffect(() => {
    if (needRefresh) update.found()
  }, [needRefresh, update])

  useEffect(() => onNewerSave(() => update.found()), [update])

  useEffect(() => {
    if (!later) return
    const back = () => {
      if (document.visibilityState === 'visible') setLater(false)
    }
    document.addEventListener('visibilitychange', back)
    return () => document.removeEventListener('visibilitychange', back)
  }, [later])

  useEffect(() => {
    if (reloadDue && (offer || status === 'installing')) reload()
  }, [reloadDue, offer, status, reload])

  return (status === 'ready' || status === 'installing') && offer && !later ? (
    <UpdateNotice
      installing={status === 'installing'}
      onUpdate={() => update.install()}
      onLater={() => setLater(true)}
    />
  ) : null
}
