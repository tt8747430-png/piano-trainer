import * as v from 'valibot'

export type Parsed<T> =
  | { readonly ok: true; readonly value: T }
  | { readonly ok: false; readonly field: string; readonly problem: string }

const STRUCTURAL = new Set(['object', 'strict_object', 'never', 'undefined'])

interface Problem {
  readonly path: readonly string[]
  readonly problem: string
}

const keysOf = (issue: v.BaseIssue<unknown>): string[] =>
  (issue.path ?? []).flatMap((item) =>
    typeof item.key === 'string' || typeof item.key === 'number' ? [String(item.key)] : [],
  )

function problemOf(issue: v.BaseIssue<unknown>): Problem {
  const path = keysOf(issue)
  const fitting = (issue.issues ?? []).filter((inner) => !STRUCTURAL.has(inner.type))
  const [inner] = fitting
  if (issue.type !== 'union' || !inner) return { path, problem: issue.message }
  const deeper = problemOf(inner)
  return { path: [...path, ...deeper.path], problem: deeper.problem }
}

export function parseWith<T>(schema: v.GenericSchema<unknown, T>, value: unknown): Parsed<T> {
  const result = v.safeParse(schema, value, { abortEarly: true })
  if (result.success) return { ok: true, value: result.output }
  const { path, problem } = problemOf(result.issues[0])
  return { ok: false, field: path.join('.'), problem }
}

export function parseRow<T extends { readonly id: string }>(
  schema: v.GenericSchema<unknown, T>,
  id: string,
  body: unknown,
): Parsed<T> {
  const parsed = parseWith(schema, body)
  if (!parsed.ok || parsed.value.id === id) return parsed
  return { ok: false, field: 'id', problem: `Expected "${id}" but received "${parsed.value.id}"` }
}

export const list = <S extends v.GenericSchema>(item: S) => v.pipe(v.array(item), v.readonly())

export const refused = (field: string, problem: string): Parsed<never> => ({
  ok: false,
  field,
  problem,
})
