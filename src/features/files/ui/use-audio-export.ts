import { useReportError } from '@piano/ui/lib'
import { useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { useStaffTitle } from '@/entities/piece'
import type { AudioOutput } from '@/shared/api/audio'
import { useServices } from '@/shared/lib/services'
import { say, sayWhile } from '@piano/ui'
import { exportAudio, type AudioExport, type HeardMusic } from '../model/export-audio'
import { exportPracticeTracks, practiceParts, type PracticePart } from '../model/practice-tracks'

function useMakingAudio() {
  const { t } = useTranslation(['songs', 'common'])
  const { audio } = useServices()
  const report = useReportError()
  const making = useRef(false)
  return function make(
    write: (audio: AudioOutput) => Promise<AudioExport>,
    words: { readonly making: string; readonly said: string },
  ) {
    if (making.current) return
    making.current = true
    sayWhile(words.making)
    void write(audio)
      .then((made) => {
        if (made.ok) return say(words.said)
        if (made.problem === 'failed') report(made.error, window.location.pathname)
        say(t('songs:export.audioFailed'), {
          label: t('common:errors.retry'),
          onClick: () => make(write, words),
        })
      })
      .finally(() => {
        making.current = false
      })
  }
}

export function useAudioExport(): (music: HeardMusic) => (click?: boolean) => void {
  const { t } = useTranslation('songs')
  const make = useMakingAudio()
  return (music) => (click) =>
    make((audio) => exportAudio(audio, music, click), {
      making: t('export.makingAudio'),
      said: t('export.saidAudio'),
    })
}

export function usePracticeTracksExport(): (
  music: HeardMusic,
  staves: readonly (string | undefined)[],
) => (() => void) | undefined {
  const { t } = useTranslation(['songs', 'music', 'player'])
  const staffTitle = useStaffTitle()
  const make = useMakingAudio()
  return (music, staves) => {
    const notes = [music, ...(music.followedBy ?? [])].flatMap((each) => each.performance.notes)
    const parts = practiceParts(
      notes,
      staves.map((name) => (name === undefined ? {} : { name })),
    )
    if (parts.length < 2) return undefined
    const nameOf = (part: PracticePart) => {
      if (part.kind === 'piano') return t('music:sheet.staves.piano')
      const staff = staffTitle(staves[part.place], part.place)
      if (part.kind === 'staff') return staff
      return part.sings
        ? t(`songs:export.voices.${part.sings}`)
        : t('player:audio.voiceOf', { part: staff, n: part.voice })
    }
    const tracks = parts.map((part) => ({ part, name: nameOf(part) }))
    const title = t('songs:export.files.practice', { title: music.title })
    return () =>
      make((audio) => exportPracticeTracks(audio, { ...music, title, tracks }), {
        making: t('songs:export.makingPractice'),
        said: t('songs:export.saidPractice'),
      })
  }
}
