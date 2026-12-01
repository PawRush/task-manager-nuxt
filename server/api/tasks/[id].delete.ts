import { db, schema } from '@nuxthub/db'
import { and, eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const { user } = await requireUserSession(event)
  const { id } = getRouterParamsAs(event, taskParamsSchema)

  const [task] = await db
    .delete(schema.tasks)
    .where(and(eq(schema.tasks.id, id), eq(schema.tasks.userId, user.id)))
    .returning({ id: schema.tasks.id })

  if (!task) {
    throw createError({ status: 404, statusText: 'Not Found', message: 'Task not found' })
  }
  return sendNoContent(event)
})
