import type { H3Event } from 'h3'
import type { z } from 'zod'

function parseOrBadRequest<T extends z.ZodType>(schema: T, input: unknown): z.output<T> {
  const result = schema.safeParse(input)
  if (!result.success) {
    throw createError({ status: 400, statusText: 'Bad Request', message: result.error.issues[0]!.message })
  }
  return result.data
}

/** Reads the JSON body, or answers 400 with the first validation message. */
export async function readBodyAs<T extends z.ZodType>(event: H3Event, schema: T): Promise<z.output<T>> {
  return parseOrBadRequest(schema, await readBody(event))
}

/** Reads the route params, or answers 400 with the first validation message. */
export function getRouterParamsAs<T extends z.ZodType>(event: H3Event, schema: T): z.output<T> {
  return parseOrBadRequest(schema, getRouterParams(event))
}
