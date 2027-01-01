import type { ScoreEditorValue } from './editor-context'
import { TAKES_PAGE } from './editor-takes'
import type { EditorStore } from './store'

const nothing = () => undefined

export function stillEditor(
  store: EditorStore,
  view: Pick<ScoreEditorValue['view'], 'field' | 'openField'> = { field: null, openField: nothing },
): ScoreEditorValue {
  return {
    store,
    takes: {
      pieceId: 'song',
      stage: 'idle',
      progress: { subscribe: () => nothing, current: () => null },
      elapsed: () => 0,
      fromBar: 0,
      open: false,
      page: TAKES_PAGE,
      show: nothing,
      leave: nothing,
      asked: false,
      answered: nothing,
      record: nothing,
      recall: nothing,
      stop: nothing,
      write: () => null,
      download: nothing,
      remove: () => nothing,
    },
    heard: null,
    transport: {
      speed: 1,
      setSpeed: nothing,
      click: false,
      setClick: nothing,
      looping: false,
      toggleLoop: nothing,
    },
    actions: {
      dispatch: (action) => store.dispatch(action),
      play: nothing,
      togglePlay: nothing,
      replay: nothing,
      goToStart: nothing,
      close: nothing,
      dismissUnsaved: nothing,
      goToBar: nothing,
      run: () => false,
      keysType: () => nothing,
    },
    view: {
      chordSymbols: true,
      lyrics: true,
      fingers: true,
      menu: false,
      setMenu: nothing,
      menuPlace: null,
      setMenuPlace: nothing,
      credits: null,
      setCredits: nothing,
      layout: 'panorama',
      hidden: [],
      transposing: false,
      cues: undefined,
      goingTo: false,
      setGoingTo: nothing,
      lasso: false,
      setLasso: nothing,
      dialog: null,
      setDialog: nothing,
      openNotations: nothing,
      onPage: nothing,
      ...view,
    },
    meta: { id: 'song', title: 'Song', playing: false, kind: 'song', unsaved: false },
  }
}
