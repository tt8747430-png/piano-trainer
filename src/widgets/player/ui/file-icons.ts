import {
  ArrowDownToLine,
  ArrowUpFromLine,
  CopyPlus,
  FileText,
  Link,
  ListMusic,
  ListPlus,
  Printer,
  Shuffle,
  type LucideIcon,
} from 'lucide-react'

const FILE_ICONS: Readonly<Record<string, LucideIcon>> = {
  duplicate: CopyPlus,
  share: Link,
  export: ArrowDownToLine,
  print: Printer,
  'import-chart': ArrowUpFromLine,
  randomize: Shuffle,
  'to-progressions': ListPlus,
  progressions: ListMusic,
}

export const fileIcon = (key: string): LucideIcon => FILE_ICONS[key] ?? FileText
