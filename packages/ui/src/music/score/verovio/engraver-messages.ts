import type { EngraveOptions } from './engrave-options'

export type EngraverRequest =
  | { readonly id: number; readonly mei: string; readonly options: EngraveOptions }
  | { readonly id: number; readonly warm: true }

export type EngraverReply =
  | { readonly id: number; readonly pages: string[] }
  | { readonly id: number; readonly error: string }
