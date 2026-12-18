import { use, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { archivedSongs, useFolderName, useLibraryLayout } from '@/entities/library'
import { selectDeviceCourses, selectDeviceLessons, useDeviceCourses } from '@/entities/course'
import { usePatternBook } from '@/entities/pattern'
import { selectOwnProgressions, usePracticeLibrary } from '@/entities/practice-library'
import { allCollections, useRepertoire } from '@/entities/piece'
import {
  allLocalesReady,
  LOCALES,
  useKeyName,
  useLocale,
  useScaleName,
  useQualityName,
  useScaleKindName,
} from '@/shared/i18n'
import { usePageWords } from '@/shared/ui'
import { indexEntries, type IndexEntry, type IndexNames } from './index-entries'

export function useIndexNames(): IndexNames {
  const { t, i18n } = useTranslation(['music', 'songs'])
  const nameScale = useScaleKindName()
  const nameQuality = useQualityName()
  use(allLocalesReady())
  const page = usePageWords()
  const key = useKeyName()
  const scaleOn = useScaleName()
  return useMemo(
    () => ({
      page,
      pageNames: (id) => LOCALES.map((locale) => i18n.getFixedT(locale, 'practice')(`pages.${id}`)),
      quality: (quality) => nameQuality(quality),
      scale: (kind) => nameScale(kind),
      scaleOn,
      key,
      songCount: (count) => t('songs:folder.songCount', { count }),
    }),
    [t, i18n, page, key, scaleOn, nameQuality, nameScale],
  )
}

export function useIndex(names: IndexNames): IndexEntry[] {
  const locale = useLocale()
  const repertoire = useRepertoire()
  const book = usePatternBook()
  const library = useLibraryLayout()
  const folderName = useFolderName()
  const progressions = usePracticeLibrary(selectOwnProgressions)
  const learnerCourses = useDeviceCourses(selectDeviceLessons)
  const learnerCourseRecords = useDeviceCourses(selectDeviceCourses)
  return useMemo(
    () =>
      indexEntries({
        locale,
        names,
        pieces: [
          ...repertoire.ownSongs,
          ...allCollections().flatMap((collection) =>
            collection.entries.map((entry) => repertoire.entry(entry.id) ?? entry),
          ),
        ],
        folders: library.folders.map((folder) => ({
          id: folder.id,
          name: folderName(folder),
          count: folder.songs.length,
        })),
        archived: new Set(
          library.archive.flatMap((entry) =>
            entry.kind === 'song' ? [entry.id] : archivedSongs(entry),
          ),
        ),
        patterns: [...book.own, ...book.builtIn],
        progressions,
        learnerCourses,
        learnerCourseRecords,
      }),
    [
      locale,
      names,
      repertoire,
      library,
      folderName,
      book,
      progressions,
      learnerCourses,
      learnerCourseRecords,
    ],
  )
}
