import type { en } from './locales/en'

type MorePlurals<K> = K extends `${infer Base}_other`
  ? `${Base}_${'zero' | 'two' | 'few' | 'many'}`
  : never

type DeepStrings<T> = {
  readonly [K in keyof T]: T[K] extends string ? string : DeepStrings<T[K]>
} & { readonly [K in MorePlurals<keyof T>]?: string }

export type LocaleResources = DeepStrings<typeof en>
