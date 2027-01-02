import shortNameRows from './data/short-names.json'
import type { PrintedName, StaffLabels } from './mei'

const SHORT_NAMES: ReadonlyMap<string, string> = new Map(
  shortNameRows.flatMap(({ en, ru }) => [en, ru].map(({ name, short }) => [name, short] as const)),
)

const NUMBER = /\s\d+$/

export function shortStaffName(name: string): string | undefined {
  const number = NUMBER.exec(name)?.[0] ?? ''
  const short = SHORT_NAMES.get(name.slice(0, name.length - number.length))
  return short === undefined ? undefined : `${short}${number}`
}

const SHORT_FORMS: ReadonlySet<string> = new Set(SHORT_NAMES.values())

export const isShortStaffName = (name: string): boolean => SHORT_FORMS.has(name.replace(NUMBER, ''))

export const STAFF_NAME_FORMS = ['full', 'short', 'none'] as const
type StaffNameForm = (typeof STAFF_NAME_FORMS)[number]

export interface StaffNaming {
  readonly first: StaffNameForm
  readonly later: StaffNameForm
}

export const STAFF_NAMING: StaffNaming = { first: 'full', later: 'short' }

const named = (name: PrintedName, form: StaffNameForm): string | undefined =>
  form === 'full' ? name.text : form === 'short' ? name.short : undefined

export const systemLabels = (labels: StaffLabels, form: StaffNameForm): StaffLabels =>
  Object.fromEntries(
    Object.entries(labels).flatMap(([staff, name]) => {
      const text = name && named(name, form)
      return text ? [[staff, { text, placeholder: name.placeholder }]] : []
    }),
  )

export const pageLabels = (labels: StaffLabels, naming: StaffNaming): StaffLabels =>
  Object.fromEntries(
    Object.entries(labels).flatMap(([staff, name]) => {
      if (!name) return []
      const text = named(name, naming.first) ?? ''
      const short = named(name, naming.later)
      return text || short ? [[staff, { text, short, placeholder: name.placeholder }]] : []
    }),
  )
