export const loadScoreView = () =>
  Promise.all([
    import('./ScoreView'),
    import('./verovio/engine').then((engine) => engine.warmEngraver()),
  ]).then(([module]) => module)
