import { useEffect, useRef, useState } from 'react'
import { recordingFile, waveformOf, type RecordingWaveform } from '@/shared/api/audio'

type Loaded = RecordingWaveform | 'loading' | 'missing'

export interface SyncPlayback {
  readonly waveform: Loaded
  readonly playing: boolean
  readonly time: number
  readonly now: () => number
  readonly play: () => void
  readonly pause: () => void
  readonly seek: (at: number) => void
}

export function useSyncPlayback(src: string): SyncPlayback {
  const [waveform, setWaveform] = useState<Loaded>('loading')
  const [playing, setPlaying] = useState(false)
  const [time, setTime] = useState(0)
  const element = useRef<HTMLAudioElement | null>(null)

  useEffect(() => {
    let left = false
    let url: string | null = null
    const audio = new Audio()
    const follow = () => setPlaying(!audio.paused)
    for (const event of ['play', 'pause', 'ended'] as const) audio.addEventListener(event, follow)
    element.current = audio
    void recordingFile(src).then(async (file) => {
      const drawn = file ? await waveformOf(await file.arrayBuffer()) : null
      if (left) return
      if (file && drawn) {
        url = URL.createObjectURL(file)
        audio.src = url
      }
      setWaveform(drawn ?? 'missing')
    })
    return () => {
      left = true
      audio.pause()
      audio.removeAttribute('src')
      element.current = null
      if (url) URL.revokeObjectURL(url)
    }
  }, [src])

  useEffect(() => {
    if (!playing) return
    let frame = requestAnimationFrame(function step() {
      setTime(element.current?.currentTime ?? 0)
      frame = requestAnimationFrame(step)
    })
    return () => cancelAnimationFrame(frame)
  }, [playing])

  return {
    waveform,
    playing,
    time,
    now: () => element.current?.currentTime ?? 0,
    play: () => void element.current?.play().catch(() => setPlaying(false)),
    pause: () => element.current?.pause(),
    seek: (at) => {
      if (element.current) element.current.currentTime = at
      setTime(at)
    },
  }
}
