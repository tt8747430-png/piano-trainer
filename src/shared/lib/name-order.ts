export const nameOrder = (locale?: string) => new Intl.Collator(locale, { numeric: true }).compare
