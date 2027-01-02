import { agreedSheetsNameTheirTempo } from './agreed-sheet-step'
import { renamePattern } from '@/entities/pattern/@x/piece'
import { isRecord, unchangedSave, withoutFields } from '@/shared/lib'
import { renameSong } from './personal/song'
import { layoutSplit, musicSplit, splitLayout } from './layout-split'
import { changesOntoBars } from './bar-changes-step'
import { tempoOntoBars } from './tempo-step'
import { spansOfFlags } from './spans-step'
import { sectionsIntoLines } from './sections-step'
import { layoutStyled, textStylesOfFlags } from './text-styles-step'
import { framesOfPageBreaks, layoutPaged } from './frame-breaks-step'
import { instrumentsOfPlayers } from './instruments-step'
import { notationWithoutUnisons } from './unisons-step'
import { songInMovements } from './movements-step'
import { versionsShareMusic } from './versions-step'
import { offsetsPerRecording } from './recordings-step'
import { chordSheetsBecomeSongs } from './chord-sheets-step'
import { movesUnified } from './moves-step'
import { bandsPlayThePiano } from './band-sound-step'
import { basePrintsNamed, linePrintsListBars } from './base-prints-step'
import { liveBeatsNameTheirTime } from './live-time-step'
import { lyricStarsKept } from './chorus-step'
import { historyPlacesPerMovement, placesPerMovement } from './places-step'
import { layoutsDoubled, ticksDoubled } from './ticks-doubled'
import { layoutWordsOfMusic, newLayoutInBarsAndSystems } from './layout-words-step'

type Music = Record<string, unknown>

function withMusic(saved: unknown, change: (music: Music) => Music): unknown {
  if (!isRecord(saved)) return saved
  const { versions, songs } = saved
  return {
    ...saved,
    ...(isRecord(versions)
      ? {
          versions: Object.fromEntries(
            Object.entries(versions).map(([id, music]) => [
              id,
              isRecord(music) ? change(music) : music,
            ]),
          ),
        }
      : {}),
    ...(Array.isArray(songs)
      ? { songs: songs.map((song: unknown) => (isRecord(song) ? change(song) : song)) }
      : {}),
  }
}

export const leadSheetForHiddenPiano = (saved: unknown): unknown =>
  withMusic(saved, ({ hidden, ...music }) =>
    Array.isArray(hidden) && hidden.includes('piano') ? { ...music, leadSheet: true } : music,
  )

export const melodyBecomesStaff = (saved: unknown): unknown =>
  withMusic(saved, ({ melody, lyricsOn, ...music }) => ({
    ...music,
    ...(typeof melody === 'string' ? { staves: [{ notes: melody }] } : {}),
    ...(lyricsOn === 'melody' ? { lyricsOn: 0 } : lyricsOn === undefined ? {} : { lyricsOn }),
  }))

export const commonTimeBecomesTimeSymbol = (saved: unknown): unknown =>
  withMusic(saved, ({ commonTime, ...music }) =>
    commonTime === true ? { ...music, timeSymbol: true } : music,
  )

const STAFF_MM_AT_FULL_SIZE = 7

export const staffSizeInMillimetres = (saved: unknown): unknown =>
  withMusic(saved, (music) => {
    const { layout } = music
    if (!isRecord(layout) || typeof layout.staffSize !== 'number') return music
    const millimetres = Math.round((layout.staffSize * STAFF_MM_AT_FULL_SIZE) / 10) / 10
    return { ...music, layout: { ...layout, staffSize: millimetres } }
  })

const ADDED_BEFORE_KEPT = new Date(0).toISOString()

export function personalSongsAddedLongAgo(saved: unknown): unknown {
  if (!isRecord(saved) || !Array.isArray(saved.songs)) return saved
  return {
    ...saved,
    songs: saved.songs.map((song: unknown) =>
      isRecord(song) && song.added === undefined ? { ...song, added: ADDED_BEFORE_KEPT } : song,
    ),
  }
}

export function layoutIntoNotationAndScore(saved: unknown): unknown {
  const split = withMusic(saved, layoutSplit)
  if (!isRecord(split) || !isRecord(split.newLayout)) return split
  return { ...split, newLayout: splitLayout(split.newLayout) }
}

export function historyLayoutIntoNotationAndScore(saved: unknown): unknown {
  if (!isRecord(saved) || !isRecord(saved.moments)) return saved
  return {
    ...saved,
    moments: Object.fromEntries(
      Object.entries(saved.moments).map(([key, list]) => [
        key,
        Array.isArray(list)
          ? list.map((moment: unknown) =>
              isRecord(moment) ? { ...moment, music: musicSplit(moment.music) } : moment,
            )
          : list,
      ]),
    ),
  }
}

const PER_PIECE = [
  'versions',
  'annotations',
  'recordingSync',
  'songVersions',
  'liveTempo',
  'comments',
] as const

const renamedKeys = (record: Record<string, unknown>): Record<string, unknown> =>
  Object.fromEntries(Object.entries(record).map(([id, value]) => [renameSong(id), value]))

function versionsWithPatterns(versions: unknown): unknown {
  if (!isRecord(versions) || !Array.isArray(versions.list)) return versions
  return {
    ...versions,
    list: versions.list.map((version: unknown) =>
      isRecord(version) && isRecord(version.params) && typeof version.params.pattern === 'string'
        ? {
            ...version,
            params: { ...version.params, pattern: renamePattern(version.params.pattern) },
          }
        : version,
    ),
  }
}

export function personalSongIds(saved: unknown): unknown {
  if (!isRecord(saved)) return saved
  const renamed: Record<string, unknown> = { ...saved }
  for (const field of PER_PIECE) {
    const record = saved[field]
    if (isRecord(record)) renamed[field] = renamedKeys(record)
  }
  const { songs, songVersions } = renamed
  if (isRecord(songVersions))
    renamed.songVersions = Object.fromEntries(
      Object.entries(songVersions).map(([id, versions]) => [id, versionsWithPatterns(versions)]),
    )
  if (Array.isArray(songs))
    renamed.songs = songs.map((song: unknown) =>
      isRecord(song) && typeof song.id === 'string' ? { ...song, id: renameSong(song.id) } : song,
    )
  return renamed
}

export const historyOfPersonalSongIds = (saved: unknown): unknown =>
  isRecord(saved) && isRecord(saved.moments)
    ? { ...saved, moments: renamedKeys(saved.moments) }
    : saved

type Step = (music: Music) => Music

const savedVersionsBy = (versions: unknown, step: Step): unknown =>
  isRecord(versions) && Array.isArray(versions.list)
    ? {
        ...versions,
        list: versions.list.map((version: unknown) =>
          isRecord(version)
            ? {
                ...version,
                ...(isRecord(version.music) ? { music: step(version.music) } : {}),
                ...(isRecord(version.changes) ? { changes: step(version.changes) } : {}),
              }
            : version,
        ),
      }
    : versions

function everySongBy(saved: unknown, step: Step): unknown {
  const moved = withMusic(saved, step)
  if (!isRecord(moved) || !isRecord(moved.songVersions)) return moved
  return {
    ...moved,
    songVersions: Object.fromEntries(
      Object.entries(moved.songVersions).map(([id, versions]) => [
        id,
        savedVersionsBy(versions, step),
      ]),
    ),
  }
}

const everyMomentBy = (saved: unknown, step: Step): unknown =>
  isRecord(saved) && isRecord(saved.moments)
    ? {
        ...saved,
        moments: Object.fromEntries(
          Object.entries(saved.moments).map(([key, list]) => [
            key,
            Array.isArray(list)
              ? list.map((moment: unknown) =>
                  isRecord(moment) && isRecord(moment.music)
                    ? { ...moment, music: step(moment.music) }
                    : moment,
                )
              : list,
          ]),
        ),
      }
    : saved

export const sectionsBecomeMarks = (saved: unknown): unknown =>
  everySongBy(saved, sectionsIntoLines)

export const historySectionsBecomeMarks = (saved: unknown): unknown =>
  everyMomentBy(saved, sectionsIntoLines)

export const changesBecomeBarMarks = (saved: unknown): unknown =>
  everySongBy(saved, changesOntoBars)

export const historyChangesBecomeBarMarks = (saved: unknown): unknown =>
  everyMomentBy(saved, changesOntoBars)

const tempoMarksBecomeBarMarks = (saved: unknown): unknown => everySongBy(saved, tempoOntoBars)

export const historyTempoMarksBecomeBarMarks = (saved: unknown): unknown =>
  everyMomentBy(saved, tempoOntoBars)

const flagsBecomeSpans = (saved: unknown): unknown => everySongBy(saved, spansOfFlags)

export const historyFlagsBecomeSpans = (saved: unknown): unknown =>
  everyMomentBy(saved, spansOfFlags)

function textFlagsBecomeStyles(saved: unknown): unknown {
  const moved = everySongBy(saved, textStylesOfFlags)
  if (!isRecord(moved) || !isRecord(moved.newLayout) || moved.newLayout.format === undefined)
    return moved
  return {
    ...moved,
    newLayout: { ...moved.newLayout, format: layoutStyled(moved.newLayout.format) },
  }
}

export const historyTextFlagsBecomeStyles = (saved: unknown): unknown =>
  everyMomentBy(saved, textStylesOfFlags)

function frameBreaksBecomeFrames(saved: unknown): unknown {
  const moved = everySongBy(saved, framesOfPageBreaks)
  if (!isRecord(moved) || !isRecord(moved.newLayout) || moved.newLayout.format === undefined)
    return moved
  return {
    ...moved,
    newLayout: { ...moved.newLayout, format: layoutPaged(moved.newLayout.format) },
  }
}

export const historyPageBreaksBecomeFrames = (saved: unknown): unknown =>
  everyMomentBy(saved, framesOfPageBreaks)

export function layoutsInBarsAndSystems(saved: unknown): unknown {
  const moved = everySongBy(saved, layoutWordsOfMusic)
  if (!isRecord(moved) || moved.newLayout === undefined) return moved
  return { ...moved, newLayout: newLayoutInBarsAndSystems(moved.newLayout) }
}

export const historyLayoutsInBarsAndSystems = (saved: unknown): unknown =>
  everyMomentBy(saved, layoutWordsOfMusic)

const playersHoldInstruments = (saved: unknown): unknown => everySongBy(saved, instrumentsOfPlayers)

export const historyPlayersHoldInstruments = (saved: unknown): unknown =>
  everyMomentBy(saved, instrumentsOfPlayers)

export function unisonRuleDropped(saved: unknown): unknown {
  const moved = everySongBy(saved, notationWithoutUnisons)
  if (!isRecord(moved) || !isRecord(moved.newLayout) || !isRecord(moved.newLayout.notation))
    return moved
  const { notation, ...newLayout } = moved.newLayout
  const { versions: _none, ...rules } = notationWithoutUnisons({ notation })
  return { ...moved, newLayout: { ...newLayout, ...rules } }
}

const historyUnisonRuleDropped = (saved: unknown): unknown =>
  everyMomentBy(saved, notationWithoutUnisons)

const chorusStarsRead = (saved: unknown): unknown => everySongBy(saved, lyricStarsKept)

const historyChorusStarsRead = (saved: unknown): unknown => everyMomentBy(saved, lyricStarsKept)

export const songsHoldFlows = (saved: unknown): unknown => everySongBy(saved, songInMovements)

export const historySongsHoldFlows = (saved: unknown): unknown =>
  everyMomentBy(saved, songInMovements)

export const movesBecomeOneOffset = (saved: unknown): unknown => movesUnified(saved)

export const historyMovesBecomeOneOffset = (saved: unknown): unknown =>
  isRecord(saved) && isRecord(saved.moments)
    ? { ...saved, moments: movesUnified(saved.moments) }
    : saved

export const PIECES_STEPS = {
  1: unchangedSave,
  2: unchangedSave,
  3: unchangedSave,
  4: leadSheetForHiddenPiano,
  5: unchangedSave,
  6: melodyBecomesStaff,
  7: commonTimeBecomesTimeSymbol,
  8: unchangedSave,
  9: unchangedSave,
  10: staffSizeInMillimetres,
  11: unchangedSave,
  12: personalSongsAddedLongAgo,
  13: unchangedSave,
  14: unchangedSave,
  15: unchangedSave,
  16: unchangedSave,
  17: unchangedSave,
  18: unchangedSave,
  19: unchangedSave,
  20: unchangedSave,
  21: unchangedSave,
  22: unchangedSave,
  23: unchangedSave,
  24: unchangedSave,
  25: unchangedSave,
  26: unchangedSave,
  27: ticksDoubled,
  28: layoutIntoNotationAndScore,
  29: unchangedSave,
  30: unchangedSave,
  31: personalSongIds,
  32: sectionsBecomeMarks,
  33: changesBecomeBarMarks,
  34: tempoMarksBecomeBarMarks,
  35: flagsBecomeSpans,
  36: textFlagsBecomeStyles,
  37: frameBreaksBecomeFrames,
  38: layoutsInBarsAndSystems,
  39: playersHoldInstruments,
  40: unisonRuleDropped,
  41: songsHoldFlows,
  42: versionsShareMusic,
  43: movesBecomeOneOffset,
  44: offsetsPerRecording,
  45: chordSheetsBecomeSongs,
  46: unchangedSave,
  47: unchangedSave,
  48: bandsPlayThePiano,
  49: withoutFields('nextSong'),
  50: basePrintsNamed,
  51: chorusStarsRead,
  52: liveBeatsNameTheirTime,
  53: agreedSheetsNameTheirTempo,
  54: linePrintsListBars,
  55: placesPerMovement,
} as const

export const HISTORY_STEPS = {
  1: layoutsDoubled,
  2: historyLayoutIntoNotationAndScore,
  3: historyOfPersonalSongIds,
  4: historySectionsBecomeMarks,
  5: historyChangesBecomeBarMarks,
  6: historyTempoMarksBecomeBarMarks,
  7: historyFlagsBecomeSpans,
  8: historyTextFlagsBecomeStyles,
  9: historyPageBreaksBecomeFrames,
  10: historyLayoutsInBarsAndSystems,
  11: historyPlayersHoldInstruments,
  12: historyUnisonRuleDropped,
  13: historySongsHoldFlows,
  14: historyMovesBecomeOneOffset,
  15: historyChorusStarsRead,
  16: historyPlacesPerMovement,
} as const
