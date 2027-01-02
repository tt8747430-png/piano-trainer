import type { ChordPlace } from '@piano/music/arrangement'
import { useEffect, useRef, useState } from 'react'
import { usePieces, usePiecesStoreApi } from '@/entities/piece'
import { sendUnsent, takeOnline } from '@/features/share'
import type { LivePlace, SheetLine } from '@/shared/api/chord-share'
import { useChordShare } from '@/shared/lib/chord-share'

const SILENT_MS = 4000

interface OnlineSheetState {
  readonly live: boolean
  readonly remote: LivePlace | null
}

export function useOnlineSheet(
  sheetId: string | undefined,
  lit: ChordPlace | null,
  beat: number | null,
): OnlineSheetState {
  const port = useChordShare()
  const store = usePiecesStoreApi()
  const linkId = usePieces((state) =>
    sheetId === undefined ? undefined : state.chordTracks.links[sheetId]?.id,
  )
  const [remote, setRemote] = useState<LivePlace | null>(null)
  const line = useRef<SheetLine | null>(null)

  useEffect(() => {
    if (sheetId === undefined || linkId === undefined) return
    const revision = () => store.getState().chordTracks.links[sheetId]?.revision ?? 0
    let reading = false
    let again = false
    const catchUp = async (): Promise<void> => {
      if (reading) {
        again = true
        return
      }
      reading = true
      await sendUnsent(port, store, sheetId)
      const read = await port.read(linkId)
      reading = false
      if (read.ok && read.value && read.value.revision > revision())
        takeOnline(store, sheetId, read.value)
      if (again) {
        again = false
        return catchUp()
      }
    }
    let quiet: ReturnType<typeof setTimeout> | undefined
    line.current = port.open(linkId, {
      onJoined: () => void catchUp(),
      onChanged: (next) => {
        if (next > revision()) void catchUp()
      },
      onPlaying: (place) => {
        clearTimeout(quiet)
        setRemote(place)
        if (place) quiet = setTimeout(() => setRemote(null), SILENT_MS)
      },
    })
    void catchUp()
    const back = () => void catchUp()
    window.addEventListener('online', back)
    return () => {
      window.removeEventListener('online', back)
      clearTimeout(quiet)
      line.current?.close()
      line.current = null
      setRemote(null)
    }
  }, [port, store, sheetId, linkId])

  const section = lit?.section
  const index = lit?.index
  useEffect(() => {
    line.current?.sendPlaying(
      section === undefined || index === undefined ? null : { section, index, beat },
    )
  }, [section, index, beat])

  return { live: linkId !== undefined, remote }
}
