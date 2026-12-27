import { type ChordQuality, chordSymbol, PITCH_CLASSES, qualityRootSpelling } from '@piano/music'

export const gridSymbols = (quality: ChordQuality): string[] =>
  PITCH_CLASSES.map((pc) => chordSymbol({ root: qualityRootSpelling(pc, quality), quality }))
