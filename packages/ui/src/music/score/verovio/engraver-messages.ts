import type { EngraveOptions } from './toolkit'

export type EngraverRequest =
  | { readonly id: number; readonly mei: string; readonly options: EngraveOptions }
  | { readonly warm: true }

export type EngraverReply =
  | { readonly id: number; readonly pages: string[] }
  | { readonly id: number; readonly error: string }
