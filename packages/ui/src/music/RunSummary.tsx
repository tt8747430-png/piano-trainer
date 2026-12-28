import type { ComponentProps } from 'react'
import { RunFrame } from './RunFrame'
import { SongRun } from './SongRun'

export function RunSummary(
  props: ComponentProps<typeof RunFrame> | ComponentProps<typeof SongRun>,
) {
  return 'run' in props ? <SongRun {...props} /> : <RunFrame {...props} />
}
