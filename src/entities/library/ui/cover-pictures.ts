import type { CoverPicture } from '@piano/ui/music'
import { KeysIcon } from '@piano/ui'
import {
  BookOpen,
  Church,
  Drum,
  Guitar,
  Headphones,
  Heart,
  Leaf,
  Mic,
  Music,
  Star,
  Sun,
  type LucideIcon,
} from 'lucide-react'

export const COVER_PICTURE_ICONS: Readonly<Record<CoverPicture, LucideIcon>> = {
  music: Music,
  piano: KeysIcon,
  mic: Mic,
  guitar: Guitar,
  headphones: Headphones,
  drum: Drum,
  church: Church,
  book: BookOpen,
  heart: Heart,
  star: Star,
  sun: Sun,
  leaf: Leaf,
}
