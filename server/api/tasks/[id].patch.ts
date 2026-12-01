import { db, schema } from '@nuxthub/db'
import { and, eq } from 'drizzle-orm'
import { z } from 'zod'

const bodySchema = z.object({
  completed: z.boolean('completed must be true or false'),
})

export default defineEventHandler(async (event) => {
  const { user } = await requireUserSession(event)
  const { id } = getRouterParamsAs(event, taskParamsSchema)
  const { completed } = await readBodyAs(event, bodySchema)

  const [task] = await db
    .update(schema.tasks)
    .set({ completed })
    .where(and(eq(schema.tasks.id, id), eq(schema.tasks.userId, user.id)))
    .returning()

  if (!task) {
    throw createError({ status: 404, statusText: 'Not Found', message: 'Task not found' })
  }
  return task
})
