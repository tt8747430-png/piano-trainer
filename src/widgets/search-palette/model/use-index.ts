import { LOCALES, useKeyName, useLocale, useNoteSpelling } from '@piano/ui/lib'
import { usePageWords } from '@/shared/practice-pages'
import { hasFinePointer, hasTouch } from '@/shared/lib'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { archivedSongs, playlistNames, usePlaylistName, useLibraryLayout } from '@/entities/library'
import { useCourses } from '@/entities/course'
import { glossarySections } from '@/entities/document'
import { useLessons } from '@/entities/lesson'
import { usePatterns } from '@/entities/pattern'
import { useProgressions } from '@/entities/progression-library'
import { useCreditNames, useRepertoire } from '@/entities/piece'
import { everyLocaleReady, useScaleName, useQualityName, useScaleKindName } from '@/shared/i18n'
import { settingsOpenTo } from '@/features/find-settings'
import { useAccount } from '@/shared/lib/account'
import { indexEntries, type IndexEntry, type IndexNames } from './index-entries'

const INDEXED_WORDS = [
  'music',
  'songs',
  'practice',
  'settings',
  'common',
  'account',
  'quiz',
] as const

const SET_IN_METRONOME = [
  'metronome.volume',
  'metronome.subdivision',
  'metronome.speed.label',
  'metronome.trainer',
] as const

export const indexWordsReady = () => everyLocaleReady(INDEXED_WORDS)

export function useIndexNames(): IndexNames {
  const { t, i18n } = useTranslation(['music', 'songs', 'practice'])
  const { t: settingText } = useTranslation(['settings', 'common', 'account'])
  const { t: drillText } = useTranslation('quiz')
  const nameScale = useScaleKindName()
  const nameQuality = useQualityName()
  const page = usePageWords()
  const key = useKeyName()
  const scaleOn = useScaleName()
  const spell = useNoteSpelling()
  const credit = useCreditNames()
  return useMemo(
    () => ({
      page,
      credit,
      pageNames: (id) =>
        LOCALES.flatMap((locale) => {
          const said = i18n.getFixedT(locale, 'practice')
          return [
            said(`pages.${id}`),
            ...(id === 'metronome' ? SET_IN_METRONOME : []).map((word) => said(word)),
          ]
        }),
      quality: (quality) => nameQuality(quality),
      scale: (kind) => nameScale(kind),
      scaleOn,
      interval: (interval) => ({
        ...(interval === 'A4' || interval === 'd5'
          ? {
              title: t(`practice:intervals.tritone.${interval}.name`),
              short: t(`practice:intervals.tritone.${interval}.short`),
            }
          : {
              title: t(`music:interval.${interval}.name`),
              short: t(`music:interval.${interval}.short`),
            }),
        names: LOCALES.map((locale) =>
          i18n.getFixedT(locale, 'music')(`interval.${interval === 'd5' ? 'A4' : interval}.name`),
        ),
      }),
      key,
      settings: settingText('settings:title'),
      setting: (text) => ({
        title: settingText(text),
        names: LOCALES.map((locale) => settingText(text, { lng: locale })),
      }),
      profile: settingText('account:profile.title'),
      drill: (id) => ({
        title: drillText(`trainers.${id}`),
        names: LOCALES.map((locale) => drillText(`trainers.${id}`, { lng: locale })),
        about: drillText(`about.${id}`),
      }),
      earTraining: LOCALES.map((locale) => drillText('earTraining', { lng: locale })),
      spell,
      songCount: (count) => t('songs:playlist.songCount', { count }),
    }),
    [t, credit, settingText, drillText, i18n, page, key, scaleOn, nameQuality, nameScale, spell],
  )
}

export function useIndex(names: IndexNames): IndexEntry[] {
  const locale = useLocale()
  const repertoire = useRepertoire()
  const patterns = usePatterns()
  const library = useLibraryLayout()
  const playlistName = usePlaylistName()
  const progressions = useProgressions()
  const lessons = useLessons()
  const courses = useCourses()
  const { account } = useAccount()
  const signedIn = Boolean(account)
  return useMemo(
    () =>
      indexEntries({
        locale,
        names,
        pieces: repertoire.songs,
        playlists: library.playlists.map((playlist) => ({
          playlist,
          name: playlistName(playlist),
          names: playlistNames(playlist),
        })),
        archived: new Set(
          library.archive.flatMap((entry) =>
            entry.kind === 'song' ? [entry.id] : archivedSongs(entry),
          ),
        ),
        patterns,
        progressions,
        lessons,
        courses,
        glossary: glossarySections(),
        settings: settingsOpenTo({ signedIn, touch: hasTouch(), finePointer: hasFinePointer() }),
        signedIn,
      }),
    [
      locale,
      names,
      repertoire,
      library,
      playlistName,
      patterns,
      progressions,
      lessons,
      courses,
      signedIn,
    ],
  )
}
