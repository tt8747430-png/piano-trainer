import type { ComponentProps } from 'react'
import { PlayingSection } from '@/widgets/player'
import { AccompanimentSettings, PatternCard } from '@/widgets/player-setup'

export function PatternRunSettings({
  swing,
  onSwing,
  ...accompaniment
}: Omit<ComponentProps<typeof AccompanimentSettings>, 'children'> &
  ComponentProps<typeof PlayingSection>) {
  return (
    <AccompanimentSettings {...accompaniment}>
      <PatternCard />
      <PlayingSection swing={swing} onSwing={onSwing} />
    </AccompanimentSettings>
  )
}
