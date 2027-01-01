import {
  AudioWaveform,
  Disc3,
  Gauge,
  BookA,
  BookOpenText,
  Ear,
  Glasses,
  CircleDot,
  Dumbbell,
  GraduationCap,
  KeyboardMusic,
  Layers,
  ListChecks,
  ListMusic,
  Metronome,
  Music,
  Folder,
  ScanSearch,
  Spline,
  SquarePlay,
  type LucideIcon,
} from 'lucide-react'
import { ScaleIcon } from '../icons'
import { PAGE_PICTURES } from './page-pictures'
import { MelodyPicture, ReadingPicture } from './PagePictures'
import type { TilePicture } from '../IconTile'
import type { Paint } from '../paint'

export interface Tile {
  readonly icon: LucideIcon
  readonly paint: Paint
  readonly picture?: TilePicture
}

export const PAGE_TILES = {
  lesson: { icon: BookOpenText, paint: 'sand' },
  course: { icon: GraduationCap, paint: 'sky' },
  chords: { icon: KeyboardMusic, paint: 'sand', picture: PAGE_PICTURES.keys },
  scales: { icon: ScaleIcon, paint: 'sky', picture: PAGE_PICTURES.staff },
  key: { icon: CircleDot, paint: 'lilac' },
  intervals: { icon: Spline, paint: 'grass', picture: PAGE_PICTURES.arc },
  tensions: { icon: Layers, paint: 'grass' },
  patterns: { icon: AudioWaveform, paint: 'lilac', picture: PAGE_PICTURES.roll },
  progressions: { icon: ListMusic, paint: 'yellow', picture: PAGE_PICTURES.roman },
  chordPlayer: { icon: SquarePlay, paint: 'yellow', picture: PAGE_PICTURES.chart },
  chordFinder: { icon: ScanSearch, paint: 'sky', picture: PAGE_PICTURES.lens },
  exercises: { icon: Dumbbell, paint: 'grass', picture: PAGE_PICTURES.drill },
  sightReading: { icon: Glasses, paint: 'sky', picture: ReadingPicture },
  melodiesByEar: { icon: Ear, paint: 'sand', picture: MelodyPicture },
  quiz: { icon: ListChecks, paint: 'lilac' },
  metronome: { icon: Metronome, paint: 'sand', picture: PAGE_PICTURES.metro },
  circleOfFifths: { icon: Disc3, paint: 'lilac', picture: PAGE_PICTURES.circle },
  tuner: { icon: Gauge, paint: 'grass', picture: PAGE_PICTURES.needle },
  song: { icon: Music, paint: 'yellow' },
  playlist: { icon: Folder, paint: 'yellow' },
  glossary: { icon: BookA, paint: 'lilac' },
} as const satisfies Readonly<Record<string, Tile>>
