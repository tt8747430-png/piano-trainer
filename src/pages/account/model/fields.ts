export const MIN_PASSWORD = 8

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export const emailProblem = (email: string): 'email' | undefined =>
  EMAIL.test(email.trim()) ? undefined : 'email'

export const passwordProblem = (password: string): 'password' | undefined =>
  password.length >= MIN_PASSWORD ? undefined : 'password'
