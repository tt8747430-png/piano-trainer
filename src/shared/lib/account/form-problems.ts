const MIN_PASSWORD = 8

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export const isEmail = (typed: string): boolean => EMAIL.test(typed.trim())

export const isLongEnough = (password: string): boolean => password.length >= MIN_PASSWORD
