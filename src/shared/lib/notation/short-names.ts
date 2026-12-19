import type { PrintedName, StaffLabels } from './mei'

const SHORT_NAMES: Readonly<Record<string, string>> = {
  Flute: 'Fl.',
  Флейта: 'Фл.',
  'Clarinet in B♭': 'Cl.',
  'Кларнет in B': 'Кл.',
  Voice: 'V.',
  Голос: 'Гол.',
  Soprano: 'S.',
  Сопрано: 'С.',
  Alto: 'A.',
  Альт: 'А.',
  Tenor: 'T.',
  Тенор: 'Т.',
  Baritone: 'Bar.',
  Баритон: 'Бар.',
  Bass: 'B.',
  Бас: 'Б.',
  Guitar: 'Gtr.',
  Гитара: 'Гит.',
  Organ: 'Org.',
  Орган: 'Орг.',
  Violin: 'Vln.',
  Скрипка: 'Скр.',
  Viola: 'Vla.',
  Cello: 'Vc.',
  Виолончель: 'Вч.',
}

export const shortStaffName = (name: string): string | undefined =>
  Object.hasOwn(SHORT_NAMES, name) ? SHORT_NAMES[name] : undefined

export const STAFF_NAME_FORMS = ['full', 'short', 'none'] as const
export type StaffNameForm = (typeof STAFF_NAME_FORMS)[number]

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
