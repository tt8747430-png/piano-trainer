const startEngraver = () => import('./verovio/engine').then((engine) => engine.warmEngraver())

export const loadEngravedScore = () =>
  Promise.all([import('./EngravedScore'), startEngraver()]).then(([module]) => module)

export const loadOpenings = () =>
  Promise.all([import('./opening-picture'), startEngraver()]).then(([module]) => module)
