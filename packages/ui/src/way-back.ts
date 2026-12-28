export type WayBack =
  | boolean
  | {
      readonly label?: string | undefined
      readonly onClick?: (() => void) | undefined
      readonly close?: boolean | undefined
    }

export function leaveBy(back: WayBack) {
  const { label, onClick, close = false } = typeof back === 'boolean' ? {} : back
  return {
    leaves: close ? 'close' : 'back',
    ...(label === undefined ? {} : { label }),
    ...(onClick ? { onClick } : {}),
  } as const
}
