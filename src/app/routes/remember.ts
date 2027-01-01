import { defaultStringifySearch, redirect } from '@tanstack/react-router'
import { sameView, selectView, type RememberedView, type ViewsStore } from '@/entities/views'
import { OPEN_THIS_MUSIC, START_PLAYING } from '@/shared/lib'
import type { Raw } from './read-search'

const SET_BEFORE_THE_START = ['mode', 'hands', 'speedTraining']

const BOUND_TO: Readonly<Record<string, readonly string[]>> = {
  pattern: ['rh', 'lh', 'inversion', 'nearest'],
  click: ['mode'],
  keys: ['mode'],
  through: [...SET_BEFORE_THE_START, 'flow'],
  bar: ['flow'],
  loop: ['flow'],
  version: ['ver', 'harmony'],
  harmony: ['ver', 'version'],
}

const VERSION = ['ver', 'version', 'harmony']
const PLAYED_IN_A_VERSION = ['pattern', 'rh', 'lh', 'inversion', 'nearest', 'chordSize']

interface OpenedBy {
  readonly plain?: true
  readonly starts?: true
  readonly thisMusic?: true
}

function viewToOpen(
  url: Raw,
  remembered: RememberedView | undefined,
  kept: readonly string[],
  { plain, starts, thisMusic }: OpenedBy,
): Raw {
  if (!remembered) return url
  if (plain && Object.keys(url).length === 0) return remembered
  const bound = new Set([
    ...Object.keys(url).flatMap((param) => BOUND_TO[param] ?? []),
    ...(starts ? SET_BEFORE_THE_START : []),
    ...(thisMusic ? ['flow'] : []),
    ...(thisMusic && url.ver === undefined ? VERSION : []),
    ...((thisMusic || url.ver !== undefined) && url.ver !== remembered.ver
      ? [...VERSION, ...PLAYED_IN_A_VERSION]
      : []),
  ])
  const filled = kept.flatMap((param) => {
    if (bound.has(param)) return []
    const value = remembered[param]
    return url[param] === undefined && value !== undefined ? [[param, value] as const] : []
  })
  return filled.length === 0 ? url : { ...Object.fromEntries(filled), ...url }
}

interface RestoreContext {
  readonly cause: 'preload' | 'enter' | 'stay'
  readonly location: {
    readonly pathname: string
    readonly search: Raw
    readonly state: OpenedBy
  }
  readonly context: {
    readonly views: ViewsStore
    readonly openedPath: () => string | undefined
  }
  readonly search: object
}

export function restoreView<S extends object>(
  read: (raw: Raw) => S,
  kept: readonly (keyof S & string)[],
) {
  return ({ cause, location, context, search }: RestoreContext): void => {
    const plain = location.state.plain === true
    const reopened = plain && Object.keys(location.search).length === 0
    const samePage = cause === 'stay' && context.openedPath() === location.pathname
    if (cause === 'preload' || (samePage && !reopened)) return
    const remembered = selectView(context.views.getState(), location.pathname)
    const opened = viewToOpen(location.search, remembered, kept, location.state)
    if (opened === location.search || sameView(read(opened), search)) return
    throw redirect({
      href: `${location.pathname}${defaultStringifySearch(opened)}`,
      replace: true,
      state: {
        ...(location.state.starts && START_PLAYING),
        ...(location.state.thisMusic && OPEN_THIS_MUSIC),
      },
    })
  }
}
