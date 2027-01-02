import { withWords } from './with-words'

const warmCovers = () =>
  void import('./warm-scores').then(({ warmOpenings }) => warmOpenings()).catch(() => undefined)
export const startEngraver = () =>
  void import('./warm-scores').then(({ warmEngraver }) => warmEngraver()).catch(() => undefined)
export const homeScreens = () => {
  warmCovers()
  return withWords(import('@/pages/learn'), ['learn', 'music'])
}
export const searchScreens = () =>
  withWords(import('@/pages/search'), [
    'search',
    'learn',
    'songs',
    'piece',
    'practice',
    'music',
    'account',
  ])
export const songsScreens = () => {
  warmCovers()
  return withWords(import('./songs-screens'), [
    'songs',
    'piece',
    'music',
    'player',
    'practice',
    'editor',
  ])
}
export const groupsScreens = () => {
  warmCovers()
  return withWords(import('@/pages/groups'), ['songs', 'piece', 'music', 'editor'])
}
export const playerScreens = () =>
  withWords(import('./player-screens'), ['player', 'music', 'piece', 'songs', 'practice', 'editor'])
export const learnScreens = () =>
  withWords(import('./learn-screens'), [
    'learn',
    'music',
    'editor',
    'songs',
    'piece',
    'player',
    'practice',
  ])
export const lessonEditorScreens = () =>
  withWords(import('@/pages/lesson-editor'), ['learn', 'music', 'songs', 'editor'])
export const explorerScreens = () =>
  withWords(import('./explorer-screens'), [
    'practice',
    'music',
    'player',
    'piece',
    'songs',
    'learn',
  ])
export const toolScreens = () =>
  withWords(import('./tool-screens'), ['practice', 'music', 'player'])
export const chordPlayerScreens = () =>
  withWords(import('@/pages/chord-player'), [
    'practice',
    'player',
    'piece',
    'songs',
    'music',
    'editor',
  ])
export const accompanimentScreens = () =>
  withWords(import('./accompaniment-screens'), [
    'practice',
    'music',
    'player',
    'piece',
    'songs',
    'editor',
  ])
export const practiceScreens = () =>
  withWords(import('./practice-screens'), [
    'practice',
    'quiz',
    'music',
    'player',
    'learn',
    'piece',
    'songs',
  ])
