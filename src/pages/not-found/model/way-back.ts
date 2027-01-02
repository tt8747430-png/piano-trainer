const SECTIONS = ['songs', 'practice', 'profile', 'settings'] as const

type SectionWay = (typeof SECTIONS)[number] | 'learn'

export const wayBackFrom = (path: string): SectionWay =>
  SECTIONS.find((section) => section === path.split('/')[1]) ?? 'learn'
