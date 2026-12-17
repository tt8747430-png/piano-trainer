import * as v from 'valibot'

export const contentOrder = v.pipe(v.number(), v.integer(), v.minValue(1))
