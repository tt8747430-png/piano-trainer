import { useCallback, useEffect, useState } from 'react'
import { createPianoDownload, type PianoDownload } from '@/shared/api/audio'

type PianoSound =
  | { readonly state: 'reading' }
  | { readonly state: 'none' }
  | {
      readonly state: 'known'
      readonly kept: number
      readonly total: number
      readonly downloading: number | null
      readonly failed: boolean
    }

export function usePianoSound(files?: PianoDownload) {
  const [download] = useState(() => files ?? createPianoDownload())
  const [sound, setSound] = useState<PianoSound>({ state: 'reading' })

  const measure = useCallback(
    async (failed = false) => {
      const kept = await download.measure()
      setSound(kept ? { state: 'known', ...kept, downloading: null, failed } : { state: 'none' })
    },
    [download],
  )

  useEffect(() => {
    let current = true
    void download.measure().then((kept) => {
      if (current)
        setSound(
          kept ? { state: 'known', ...kept, downloading: null, failed: false } : { state: 'none' },
        )
    })
    return () => {
      current = false
    }
  }, [download])

  const start = useCallback(async () => {
    const whole = await download.download((share) =>
      setSound((was) =>
        was.state === 'known' ? { ...was, downloading: share, failed: false } : was,
      ),
    )
    await measure(!whole)
  }, [download, measure])

  const remove = useCallback(async () => {
    await download.remove()
    await measure()
  }, [download, measure])

  return { sound, download: start, remove }
}

export type PianoSoundControl = ReturnType<typeof usePianoSound>
