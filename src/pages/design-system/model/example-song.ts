import { catalogPatterns } from '@/entities/pattern'
import { arrangePiece, ownChoice, type ChartPiece } from '@/entities/piece'

export const CHART = {
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C G F C'],
  lyrics: ['Freu- de, schö- ner Göt- ter- fun- ken, Toch- ter aus E- ly- si- um'],
  lyricsOn: 'rh',
  hands: {
    rh: 'E5/1 E5/1 F5/1 G5/1 | G5/1 F5/1 E5/1 D5/1 | C5/1 C5/1 D5/1 E5/1 | E5/1.5 D5/0.5 D5/2',
    lh: 'C3/4 | G2/4 | F2/4 | C3/4',
  },
} as const
export const SONG: ChartPiece = { id: 'example', kind: 'song', title: '', ...CHART }
export const PERFORMANCE = arrangePiece(SONG, ownChoice(SONG), catalogPatterns)
