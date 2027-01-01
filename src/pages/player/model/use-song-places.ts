import { ListMusic } from 'lucide-react'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { beatGroupInBar, writtenBarAt } from '@/features/playback'
import { PLAYER_KEYS, type PracticePlayer } from '@/widgets/player'
import { sectionRange } from '@/widgets/score-view'
import { opensOnPickup, printedBarNumber } from '@piano/music'
import type { SearchedItem } from '@piano/ui'
import { useShortcuts } from '@piano/ui/lib'
import type { PrintedSong } from './printed-song'
import {
  phraseStarts,
  sectionStarts,
  startAfter,
  startBefore,
  type SectionStart,
} from './section-starts'

export function useSongPlaces(
  { performance, headings }: Pick<PrintedSong, 'performance' | 'headings'>,
  player: PracticePlayer,
  enabled: boolean,
): { readonly found: () => readonly SearchedItem[]; readonly toRandom: (() => void) | null } {
  const { t } = useTranslation(['player', 'music'])
  const { practice, loop } = player
  const starts = useMemo(
    () => sectionStarts(performance.bars, headings),
    [performance.bars, headings],
  )
  const toBar = (bar: number) => {
    const group = beatGroupInBar(performance, bar)
    if (group !== null) practice.jumpToBeatGroup(group)
  }
  const toSection = (start: SectionStart | undefined) => {
    if (!start) return
    if (loop) player.setLoop(sectionRange(performance.bars, headings, start.bar))
    else toBar(start.bar)
  }
  const here = writtenBarAt(performance, practice.state.beatGroup)
  const pickup = opensOnPickup(performance.bars, performance.meter)
  const phrases = phraseStarts(performance.bars.length, starts, pickup)
  const inHand = phrases.findLast((bar) => bar <= here)
  const elsewhere = phrases.filter(
    (bar) => bar !== inHand && (!loop || (bar >= loop.first && bar <= loop.last)),
  )
  const toRandom =
    elsewhere.length > 0
      ? () => toBar(elsewhere[Math.floor(Math.random() * elsewhere.length)] ?? 0)
      : null
  useShortcuts(
    t('shortcuts.group'),
    [
      ...(starts.length > 1
        ? [
            {
              label: t('shortcuts.sectionBefore'),
              combo: PLAYER_KEYS.sectionBefore,
              run: () => toSection(startBefore(starts, here)),
            },
            {
              label: t('shortcuts.sectionAfter'),
              combo: PLAYER_KEYS.sectionAfter,
              run: () => toSection(startAfter(starts, here)),
            },
          ]
        : []),
      ...(toRandom
        ? [{ label: t('randomPlace'), combo: PLAYER_KEYS.randomPlace, run: toRandom }]
        : []),
    ],
    { enabled },
  )
  const numbered = (bar: number) =>
    pickup && bar === 0
      ? t('music:sheet.pickup')
      : t('line.one', { n: printedBarNumber(performance.bars, bar, pickup) })
  const found = () => [
    ...starts.map((start) => ({
      id: `section/${start.bar}`,
      label: start.name,
      detail: numbered(start.bar),
      icon: ListMusic,
      run: () => toSection(start),
    })),
    ...performance.bars.map((_, bar) => ({
      id: `bar/${bar}`,
      label: numbered(bar),
      icon: ListMusic,
      reason: loop && (bar < loop.first || bar > loop.last) ? t('outsideLoop') : undefined,
      run: () => toBar(bar),
    })),
  ]
  return { found, toRandom }
}
