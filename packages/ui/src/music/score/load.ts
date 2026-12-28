const startEngraver = () => import('./verovio/engine').then((engine) => engine.warmEngraver())

export const loadScoreView = () =>
  Promise.all([import('./ScoreView'), startEngraver()]).then(([module]) => module)

export const loadOpenings = () =>
  Promise.all([import('./opening-picture'), startEngraver()]).then(([module]) => module)
