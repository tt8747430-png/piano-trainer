import type { PlayedRun } from '@/entities/progress'

const SONG_PATH = /^\/play\/([^/?#]+)(?:[?#]|$)/

export const songOfRun = ({ href }: Pick<PlayedRun, 'href'>): string | undefined =>
  SONG_PATH.exec(href)?.[1]
