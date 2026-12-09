import type { StaffLabels } from './mei'

const SHORT_NAMES: Readonly<Record<string, string>> = {
  Flute: 'Fl.',
  Флейта: 'Фл.',
  Clarinet: 'Cl.',
  Кларнет: 'Кл.',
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
  Violin: 'Vln.',
  Скрипка: 'Скр.',
  Viola: 'Vla.',
  Cello: 'Vc.',
  Виолончель: 'Вч.',
}

export const shortStaffName = (name: string): string | undefined =>
  Object.hasOwn(SHORT_NAMES, name) ? SHORT_NAMES[name] : undefined

export const shortLabels = (labels: StaffLabels): StaffLabels =>
  Object.fromEntries(
    Object.entries(labels).flatMap(([staff, name]) =>
      name?.short ? [[staff, { text: name.short }]] : [],
    ),
  )
