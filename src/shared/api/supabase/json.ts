import { isRecord } from '@/shared/lib'
import type { Json } from './database.types'

export const isJson = (value: unknown): value is Json =>
  value === null ||
  typeof value === 'string' ||
  typeof value === 'number' ||
  typeof value === 'boolean' ||
  (Array.isArray(value) && value.every(isJson)) ||
  (isRecord(value) && Object.values(value).every((field) => field === undefined || isJson(field)))

export const storableText = (text: string): string =>
  text.replaceAll('\u0000', '').replace(/\p{Surrogate}/gu, '')

const storable = (_key: string, value: unknown): unknown =>
  typeof value === 'string' ? storableText(value) : value

export function toJson(value: unknown): Json {
  const parsed: unknown = JSON.parse(JSON.stringify(value, storable) ?? 'null')
  if (!isJson(parsed)) throw new TypeError('JSON.parse read a value JSON cannot hold')
  return parsed
}
