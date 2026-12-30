import { PRACTICE_PAGES } from '@/shared/practice-pages'
import { PAGE_TILES, type Tile } from '@piano/ui/music'
import type { RegisteredRouter, ValidateNavigateOptions } from '@tanstack/react-router'
import { Music } from 'lucide-react'
import { OPEN_PLAINLY, qualityParams, type Up } from '@/shared/lib'
import { noteParam } from '@piano/music'
import { settingLink } from '@/features/find-settings'
import type { IndexTarget } from './index-entries'

function opens<TOptions>(options: ValidateNavigateOptions<RegisteredRouter, TOptions>): Up
function opens(options: ValidateNavigateOptions): Up {
  return options
}

const SONG_TILE: Tile = { icon: Music, paint: 'lilac' }

export const exploreLink = (query: string): Up =>
  opens({ to: '/songs', search: { view: 'explore', q: query } })

export function targetLink(target: IndexTarget): { readonly link: Up; readonly tile: Tile } {
  switch (target.opens) {
    case 'page': {
      const { to, tile } = PRACTICE_PAGES[target.page]
      return { link: opens({ to, state: OPEN_PLAINLY }), tile }
    }
    case 'piece': {
      const params = { pieceId: target.entry.id }
      return {
        link:
          target.entry.kind === 'study'
            ? opens({ to: '/practice/accompaniment/studies/$pieceId', params })
            : opens({ to: '/songs/$pieceId', params }),
        tile: SONG_TILE,
      }
    }
    case 'playlist':
      return {
        link: opens({
          to: '/songs/playlists/$playlistId',
          params: { playlistId: target.playlist.id },
        }),
        tile: PAGE_TILES.playlist,
      }
    case 'lesson':
      return {
        link: opens({ to: '/lessons/$lessonId', params: { lessonId: target.lesson } }),
        tile: PAGE_TILES.lesson,
      }
    case 'course':
      return {
        link: opens({ to: '/courses/$courseId', params: { courseId: target.course } }),
        tile: PAGE_TILES.course,
      }
    case 'course-lesson':
      return {
        link: opens({
          to: '/courses/$courseId/$lessonId',
          params: { courseId: target.course, lessonId: target.lesson },
        }),
        tile: PAGE_TILES.lesson,
      }
    case 'chord':
      return {
        link: opens({
          to: '/practice/chords',
          search: { root: noteParam(target.root), ...qualityParams(target.quality) },
        }),
        tile: PAGE_TILES.chords,
      }
    case 'scale':
      return {
        link: opens({
          to: '/practice/scales',
          search: {
            kind: target.scale,
            ...(target.root ? { root: noteParam(target.root) } : {}),
          },
        }),
        tile: PAGE_TILES.scales,
      }
    case 'interval':
      return {
        link: opens({ to: '/practice/intervals', search: { iv: target.interval } }),
        tile: PRACTICE_PAGES.intervals.tile,
      }
    case 'progression':
      return {
        link: opens({
          to: '/practice/progressions/$progressionId',
          params: { progressionId: target.id },
        }),
        tile: PAGE_TILES.progressions,
      }
    case 'typed-line':
      return {
        link: opens({
          to: '/practice/progressions/line',
          search: { key: target.key, p: target.p },
        }),
        tile: PAGE_TILES.progressions,
      }
    case 'pattern':
      return {
        link: opens({
          to: '/practice/accompaniment/patterns/$patternId',
          params: { patternId: target.pattern },
        }),
        tile: PAGE_TILES.patterns,
      }
    case 'term':
      return { link: opens({ to: '/glossary', hash: target.term }), tile: PAGE_TILES.glossary }
    case 'place':
      return { link: opens({ to: target.place.to }), tile: target.place.tile }
    case 'drill':
      return {
        link: opens({ to: '/practice/trainer/$trainerId', params: { trainerId: target.drill } }),
        tile: PAGE_TILES.quiz,
      }
    case 'setting':
      return { link: opens(settingLink(target.page, target.setting)), tile: target.page }
    case 'exercise':
      return {
        link: opens({
          to: '/practice/exercises/$exerciseId',
          params: { exerciseId: target.exercise },
        }),
        tile: PAGE_TILES.exercises,
      }
  }
}
