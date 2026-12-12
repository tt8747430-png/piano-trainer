export const PLAYER_KINDS = ['score', 'chart', 'example', 'progression', 'exercise'] as const
export type PlayerKind = (typeof PLAYER_KINDS)[number]

export const PLAYER_CONTROLS = [
  'staves',
  'accompaniment',
  'swing',
  'chordSize',
  'simplify',
  'sections',
  'edit',
  'otherHand',
  'pedal',
] as const
export type PlayerControl = (typeof PLAYER_CONTROLS)[number]

const TABLE: Readonly<Record<PlayerKind, readonly PlayerControl[]>> = {
  score: ['staves', 'swing', 'sections', 'edit', 'otherHand', 'pedal'],
  chart: PLAYER_CONTROLS,
  example: PLAYER_CONTROLS,
  progression: ['accompaniment', 'swing', 'chordSize', 'otherHand', 'pedal'],
  exercise: ['swing', 'otherHand', 'pedal'],
}

const inOrder = (kind: PlayerKind): ReadonlySet<PlayerControl> =>
  new Set(PLAYER_CONTROLS.filter((control) => TABLE[kind].includes(control)))
const SETS: Readonly<Record<PlayerKind, ReadonlySet<PlayerControl>>> = {
  score: inOrder('score'),
  chart: inOrder('chart'),
  example: inOrder('example'),
  progression: inOrder('progression'),
  exercise: inOrder('exercise'),
}

export const controlsFor = (kind: PlayerKind): ReadonlySet<PlayerControl> => SETS[kind]
