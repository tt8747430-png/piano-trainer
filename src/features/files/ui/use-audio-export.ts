import { useReportError } from '@piano/ui/lib'
import { useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { useStaffTitle } from '@/entities/piece'
import type { AudioOutput } from '@/shared/api/audio'
import { useServices } from '@/shared/lib/services'
import { say, sayWhile } from '@piano/ui'
import {
  AudioUnavailableError,
  exportAudio,
  heardInOrder,
  type HeardMusic,
  type Recording,
} from '../model/export-audio'
import { exportPracticeTracks, practiceParts, type PracticePart } from '../model/practice-tracks'
import { writeFile } from '../model/write-file'

function useMakingAudio() {
  const { t } = useTranslation(['songs', 'common'])
  const { audio } = useServices()
  const report = useReportError()
  const making = useRef(false)
  return async function make(
    write: (audio: AudioOutput) => Promise<void>,
    words: { readonly making: string; readonly said: string },
  ): Promise<void> {
    if (making.current) return
    making.current = true
    sayWhile(words.making)
    await writeFile(() => write(audio), {
      written: () => say(words.said),
      failed: (error) => {
        if (!(error instanceof AudioUnavailableError)) report(error, window.location.pathname)
        say(t('songs:export.audioFailed'), {
          label: t('common:errors.retry'),
          onClick: () => void make(write, words),
        })
      },
    })
    making.current = false
  }
}

export function useWavExport(): (recording: () => Recording, title: string) => void {
  const { t } = useTranslation('songs')
  const make = useMakingAudio()
  return (recording, title) =>
    void make(async (audio) => exportAudio(audio, recording(), title), {
      making: t('export.makingAudio'),
      said: t('export.saidAudio'),
    })
}

export function useAudioExport(): (music: HeardMusic) => (click?: boolean) => void {
  const exportWav = useWavExport()
  return (music) => (click) =>
    exportWav(() => heardInOrder([music, ...(music.followedBy ?? [])], click), music.title)
}

const partsOf = (music: HeardMusic, staves: readonly (string | undefined)[]) =>
  practiceParts(
    [music, ...(music.followedBy ?? [])].flatMap((each) => each.performance.notes),
    staves.map((name) => (name === undefined ? {} : { name })),
  )

export function usePracticeTracksExport(): (
  music: () => HeardMusic,
  staves: readonly (string | undefined)[],
) => void {
  const { t } = useTranslation(['songs', 'music', 'player'])
  const staffTitle = useStaffTitle()
  const make = useMakingAudio()
  return (musicOf, staves) => {
    const nameOf = (part: PracticePart) => {
      if (part.kind === 'piano') return t('music:sheet.staves.piano')
      const staff = staffTitle(staves[part.place], part.place)
      if (part.kind === 'staff') return staff
      return part.sings
        ? t(`songs:export.voices.${part.sings}`)
        : t('player:audio.voiceOf', { part: staff, n: part.voice })
    }
    void make(
      async (audio) => {
        const music = musicOf()
        await exportPracticeTracks(audio, {
          ...music,
          title: t('songs:export.files.practice', { title: music.title }),
          tracks: partsOf(music, staves).map((part) => ({ part, name: nameOf(part) })),
        })
      },
      { making: t('songs:export.makingPractice'), said: t('songs:export.saidPractice') },
    )
  }
}
